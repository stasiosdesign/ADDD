// The image audit (2026-11-30): every picture on every built page, measured
// in a real browser at the widths the site is designed for, and what each
// page downloads.
//
//   node scripts/images/audit.mjs [--dir dist] [--out audit.json] [--pass measure|transfer|both]
//
// measure    each page at 15 widths from 360 to 2560: every <img>'s box on
//            the page, how it fills it (object-fit), its source's size, and
//            so how many source pixels it needs at each width (the box, or
//            the part of the picture a crop shows, times the screen's
//            density); and every CSS background picture the same way.
// transfer   each page at four screens (a 3x phone, a 2x tablet, a 2x
//            laptop, a 1x desktop), scrolled to the end so every lazy picture
//            loads, cache off: every picture downloaded, its bytes and the
//            box it was shown in.
//
// It serves the built site (dist, or --dir) itself, so it measures exactly
// what Vercel will serve. scripts/images/report.mjs turns its JSON into the
// tables; src/images/slots.ts is where the sizes it finds are written down.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { launch } from "../og/chrome.mjs";

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
const DIR = resolve(arg("dir", "dist"));
const OUT = arg("out", "image-audit.json");
const PASS = arg("pass", "both");
const ONLY = arg("pages", "");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

/** dist as Vercel serves it: clean addresses (/about → about.html) */
function serve(dir) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const candidates = [path, `${path}.html`, join(path, "index.html")].map((p) => join(dir, p));
    const file = candidates.find((p) => existsSync(p) && statSync(p).isFile());
    if (!file) {
      res.writeHead(404, { "content-type": "text/html" }).end(readFileSync(join(dir, "404.html")));
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

// The pages: every page the build made, but the internal ones
const stamp = JSON.parse(readFileSync(join(DIR, "build.json"), "utf8"));
const SKIP = new Set(["/404", "/backend", "/style-guide", "/report-template", "/newsletter-template"]);
const pages = stamp.pages.filter((p) => !SKIP.has(p) && (!ONLY || ONLY.split(",").includes(p)));

// The widths the site is laid out for: each breakpoint's edges (479/480,
// 767/768, 991/992), the scaling system's ideal and limit widths (390, 550,
// 834, 912, 1170, 1440, 1920) and a wide desktop past them (2560)
const WIDTHS = [360, 390, 479, 480, 600, 767, 768, 834, 912, 991, 992, 1170, 1440, 1920, 2560];
// The screens the transfer pass stands for
const SCREENS = [
  { name: "phone", width: 390, height: 844, dpr: 3, mobile: true },
  { name: "tablet", width: 834, height: 1194, dpr: 2, mobile: true },
  { name: "laptop", width: 1440, height: 900, dpr: 2, mobile: false },
  { name: "desktop", width: 1920, height: 1080, dpr: 1, mobile: false },
];

// In the page: every picture's box and what it needs
const MEASURE = `(async () => {
  const imgs = [...document.querySelectorAll('img')];
  imgs.forEach((img) => { img.loading = 'eager'; });
  await Promise.all(imgs.map((img) => Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 4000))])));
  const classOf = (el) => el ? el.tagName.toLowerCase() + [...el.classList].filter((c) => !/^(is--|has--|w-)/.test(c)).map((c) => '.' + c).join('') : '';
  const fieldOf = (el) => (el.closest('[data-page-field],[data-page-bg]')?.getAttribute('data-page-field') ?? el.closest('[data-page-bg]')?.getAttribute('data-page-bg') ?? '').replace(/\\.\\d+\\./g, '.*.');
  const shownAt = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  const rows = [];
  for (const img of imgs) {
    const r = img.getBoundingClientRect();
    const s = getComputedStyle(img);
    rows.push({
      kind: 'img', key: classOf(img.parentElement) + ' > ' + classOf(img), field: fieldOf(img),
      src: img.currentSrc || img.src, srcset: img.getAttribute('srcset') || '', sizes: img.getAttribute('sizes') || '',
      w: r.width, h: r.height, fit: s.objectFit, nw: img.naturalWidth, nh: img.naturalHeight,
      shown: shownAt(img) && r.width > 0 && r.height > 0, lazy: img.getAttribute('loading') || '',
    });
  }
  for (const el of document.querySelectorAll('body *')) {
    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(el, pseudo);
      const m = /url\\(["']?([^"')]+)["']?\\)/.exec(s.backgroundImage);
      if (!m) continue;
      const r = el.getBoundingClientRect();
      rows.push({ kind: 'bg', key: classOf(el) + (pseudo ?? ''), field: fieldOf(el), src: new URL(m[1], location.href).href, w: r.width, h: r.height, fit: s.backgroundSize, repeat: s.backgroundRepeat, shown: shownAt(el) && r.width > 0 && r.height > 0 });
    }
  }
  return rows;
})()`;

async function measure(origin) {
  const results = [];
  const page = await launch({ width: 1440, height: 900 });
  try {
    await page.onNewDocument(`try { sessionStorage.setItem("addd:intro", "played") } catch {}`);
    for (const path of pages) {
      for (const width of WIDTHS) {
        await page.send("Emulation.setDeviceMetricsOverride", { width, height: width < 768 ? 844 : 1000, deviceScaleFactor: 1, mobile: width < 992 });
        await page.goto(`${origin}${path}`, 700);
        const rows = await page.eval(MEASURE);
        for (const row of rows) results.push({ page: path, vw: width, ...row });
      }
      console.log(`measured ${path}`);
    }
  } finally {
    await page.close();
  }
  return results;
}

async function transfer(origin) {
  const results = [];
  for (const screen of SCREENS) {
    const page = await launch({ width: screen.width, height: screen.height });
    try {
      await page.onNewDocument(`try { sessionStorage.setItem("addd:intro", "played") } catch {}`);
      await page.send("Network.enable");
      await page.send("Network.setCacheDisabled", { cacheDisabled: true });
      await page.send("Emulation.setDeviceMetricsOverride", { width: screen.width, height: screen.height, deviceScaleFactor: screen.dpr, mobile: screen.mobile });
      const requests = new Map();
      page.on("Network.responseReceived", ({ requestId, type, response }) => {
        if (type === "Image") requests.set(requestId, { url: response.url, mime: response.mimeType, bytes: 0 });
      });
      page.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
        const r = requests.get(requestId);
        if (r) r.bytes = encodedDataLength;
      });
      for (const path of pages) {
        requests.clear();
        await page.goto(`${origin}${path}`, 800);
        // down the page, so every lazy picture is asked for, then back up
        const height = await page.eval("document.documentElement.scrollHeight");
        for (let y = 0; y < height; y += Math.round(screen.height * 0.8)) {
          await page.eval(`window.scrollTo(0, ${y})`);
          await page.sleep(120);
        }
        await page.sleep(1500);
        // the box each downloaded picture is shown in, at the end
        const boxes = await page.eval(`Object.fromEntries([...document.querySelectorAll('img')].filter((i) => i.currentSrc).map((i) => { const r = i.getBoundingClientRect(); return [i.currentSrc, [Math.round(r.width), Math.round(r.height), i.naturalWidth, i.naturalHeight]]; }))`);
        for (const r of requests.values()) results.push({ screen: screen.name, dpr: screen.dpr, page: path, ...r, box: boxes[r.url] ?? null });
        console.log(`transfer ${screen.name} ${path}: ${[...requests.values()].reduce((s, r) => s + r.bytes, 0)} bytes`);
      }
    } finally {
      await page.close();
    }
  }
  return results;
}

const { server, origin } = await serve(DIR);
try {
  const out = { dir: DIR, at: new Date().toISOString(), pages };
  if (PASS !== "transfer") out.measure = await measure(origin);
  if (PASS !== "measure") out.transfer = await transfer(origin);
  writeFileSync(OUT, JSON.stringify(out));
  console.log(`written ${OUT}`);
} finally {
  server.close();
}
