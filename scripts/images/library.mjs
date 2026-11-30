// The library's copies (the image audit, 2026-11-30): every raster picture
// in public/assets, at the widths src/images/responsive.ts offers, as AVIF,
// and one WebP for a browser without AVIF, in public/assets/sizes/ (the
// same folders); src/images/library.json lists them for the pages.
//
//   node scripts/images/library.mjs           make what's missing or changed
//   node scripts/images/library.mjs --check   say what's missing (npm run check)
//   node scripts/images/library.mjs --all     make every copy again
//
// The originals are never changed. A copy is never wider than its
// original, nor than 3200px (the most any placement needs; a logo 960).
// Photographs are AVIF quality 60 at 4:2:0: closer to their originals than
// the WebPs the site served before, in about the same bytes at full size
// and far fewer at the widths a phone takes (measured 2026-11-30: SSIM
// 0.941 against 0.933, PSNR 39.5 against 37.2 dB). Pictures with
// transparency (the logos) 80 at 4:4:4, which keeps thin lines and edges
// clean. Left as they are: the
// sharing pictures (og/, share-card.png: the platforms that read them want
// JPEG or PNG), the touch icon (webclip.png: PNG by its spec) and the grain
// textures (a tile of noise, which AVIF smooths away).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PUBLIC = join(ROOT, "public");
const MANIFEST = join(ROOT, "src/images/library.json");
const CHECK = process.argv.includes("--check");
const ALL = process.argv.includes("--all");

// The widths (responsive.ts, LADDER, from 320), up to the original's
const WIDTHS = [320, 480, 640, 800, 960, 1120, 1280, 1440, 1600, 1920, 2240, 2560, 2880, 3200];
const MAX = 3200;
const SKIP = [/^assets\/images\/og\//, /^assets\/images\/share-card\.png$/, /^assets\/icons\/webclip\.png$/, /grain/, /^assets\/sizes\//];
// A copy made from a better source than the file itself: the About page's
// pictures, saved from their originals as WebP in one step, are made again
// from those originals, whole and at full size
const MASTERS = {
  "/assets/images/allister-keynote-stage-wide.webp": { from: "assets/images/allister-keynote-stage.jpg" },
  // the 4:5 portrait cut from the headshot (as it was made, 2026-11-30)
  "/assets/images/allister-headshot-bw-portrait.webp": { from: "assets/images/allister-headshot-bw.png", extract: { left: 0, top: 26, width: 1463, height: 1829 } },
};

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]));
const rasters = files(join(PUBLIC, "assets"))
  .map((file) => relative(PUBLIC, file).split(sep).join("/"))
  .filter((path) => /\.(jpe?g|png|webp|avif|gif)$/i.test(path) && !SKIP.some((pattern) => pattern.test(path)))
  .sort();

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const hashOf = (path) => createHash("sha1").update(readFileSync(join(PUBLIC, path))).digest("hex").slice(0, 12);
const copyPath = (path, width, ext) => `/${path.replace(/^assets\//, "assets/sizes/").replace(/\.[a-z0-9]+$/i, "")}-${width}.${ext}`;

const problems = [];
const next = {};
for (const path of rasters) {
  const key = `/${path}`;
  const master = MASTERS[key];
  const hash = hashOf(master?.from ?? path) + (master ? `+${master.extract ? Object.values(master.extract).join("x") : "whole"}` : "");
  const known = manifest[key];
  const complete = known && known.hash === hash && [...known.avif.map((w) => copyPath(path, w, "avif")), known.fallback].every((p) => existsSync(join(PUBLIC, p)));
  if (complete && !ALL) {
    next[key] = known;
    continue;
  }
  if (CHECK) {
    problems.push(`${key}: ${known ? "its copies are out of date or missing" : "has no copies"}`);
    continue;
  }
  let image = sharp(join(PUBLIC, master?.from ?? path)).rotate();
  if (master?.extract) image = image.extract(master.extract);
  const { data, info } = await image.toBuffer({ resolveWithObject: true });
  const meta = await sharp(join(PUBLIC, master?.from ?? path)).metadata();
  const alpha = info.channels === 4 && (await sharp(data).stats()).channels[3].min < 255;
  // a logo never shows wider than a few hundred pixels: copies up to 960
  const top = Math.min(info.width, path.startsWith("assets/logos/") ? 960 : MAX);
  const widths = [...WIDTHS.filter((w) => w < top * 0.92), top];
  for (const width of widths) {
    const out = join(PUBLIC, copyPath(path, width, "avif"));
    mkdirSync(dirname(out), { recursive: true });
    await sharp(data)
      .resize({ width, kernel: "lanczos3" })
      .avif(alpha ? { quality: 80, effort: 6, chromaSubsampling: "4:4:4" } : { quality: 60, effort: 6, chromaSubsampling: "4:2:0" })
      .toFile(out);
  }
  // the fallback: one WebP, up to 1920 wide
  const fallbackWidth = Math.min(info.width, 1920);
  const fallback = copyPath(path, fallbackWidth, "webp");
  await sharp(data).resize({ width: fallbackWidth, kernel: "lanczos3" }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(join(PUBLIC, fallback));
  next[key] = { width: info.width, height: info.height, avif: widths, fallback, hash };
  console.log(`${key}: ${widths.join(", ")} (${meta.format}${alpha ? ", transparent" : ""})`);
}

if (CHECK) {
  if (problems.length) {
    console.error(`The library's copies (scripts/images/library.mjs) need making:\n  ${problems.join("\n  ")}\nRun: node scripts/images/library.mjs`);
    process.exit(1);
  }
  console.log(`library copies: ${rasters.length} pictures, all made`);
} else {
  writeFileSync(MANIFEST, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`src/images/library.json: ${Object.keys(next).length} pictures`);
}
