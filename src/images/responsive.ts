/* A picture as the browser should get it (the image audit, 2026-11-30):
   the copies a placement's srcset offers, its sizes, and for the site's own
   files a modern format beside the original. Every <img> the pages draw
   comes through here (components/Img.astro), whatever the picture's source:

   - Sanity's image CDN: a copy at each width (w=), each in the best format
     the browser takes (auto=format: AVIF, else WebP), the editor's crop
     kept (rect=), never wider than the picture or the placement's need.
   - The site's own library (/assets/...): the AVIF copies
     scripts/images/library.mjs makes (/assets/sizes/...), listed in
     library.json, offered in a <picture>; the img's own file a WebP copy
     for a browser without AVIF.
   - beehiiv's pictures (the newsletter's thumbnails, PNGs of up to 900 KB
     on its S3 bucket): through beehiiv's own image CDN, which resizes and
     sends AVIF or WebP (format=auto) and, should it fail, the original
     (onerror=redirect).
   - Anything else (an SVG, another site's picture): as it is.

   The widths come from one ladder, so copies are shared between placements
   and stay in the CDNs' caches. */
import library from "./library.json";
import { widthsUpTo } from "./ladder";
import { SLOTS, needOf, type SlotName } from "./slots";

export type Sized = {
  src: string;
  srcset?: string;
  sizes?: string;
  /** The AVIF copies, for a <picture>'s source (the site's own files) */
  avif?: string;
};

/** The newsletter cards' animated thumbnails: "original" (moving, 13–45 MB each) or "still" (the first frame, resized) */
const GIF_THUMBNAILS: "original" | "still" = "original";

type LibraryEntry = { width: number; height: number; avif: number[]; fallback: string };
const LIBRARY = library as Record<string, LibraryEntry>;

const SANITY = /^https:\/\/cdn\.sanity\.io\/images\/[^/]+\/[^/]+\/[^/?]+-(\d+)x(\d+)\.([a-z0-9]+)(\?.*)?$/i;
// an animated GIF, by its file name: beehiiv's addresses end in a version
// (".gif?t=…"), so the name is read before any query (2026-12-01: a plain
// .gif$ never matched, and every GIF was sent through the resizing CDN)
const isGif = (path: string) => /\.gif(?:[?#]|$)/i.test(path);
const BEEHIIV = /^https:\/\/(?:beehiiv-images-production\.s3\.amazonaws\.com|media\.beehiiv\.com)\/(?:cdn-cgi\/image\/[^/]+\/)?(uploads\/.+)$/i;

const withParam = (url: string, key: string, value: string | number) => {
  const u = new URL(url);
  u.searchParams.set(key, String(value));
  return u.toString();
};

/** A picture for a placement: its src, srcset, sizes, and AVIF copies where the site has them */
export function sized(source: string | undefined | null, slotName: SlotName): Sized {
  const src = source ?? "";
  if (!src) return { src };
  const slot = SLOTS[slotName];
  const need = needOf(slot);

  // Sanity's CDN
  const sanity = SANITY.exec(src);
  if (sanity) {
    const [, w, , format] = sanity;
    if (format.toLowerCase() === "svg") return { src };
    // the editor's crop: the copies are of that part
    const rect = new URL(src).searchParams.get("rect")?.split(",").map(Number);
    const sourceWidth = rect?.length === 4 ? rect[2] : Number(w);
    const top = Math.min(need, sourceWidth);
    const widths = widthsUpTo(top);
    return {
      src: withParam(src, "w", top),
      srcset: widths.map((width) => `${withParam(src, "w", width)} ${width}w`).join(", "),
      sizes: slot.sizes,
    };
  }

  // the site's library
  const path = src.startsWith("/") ? src : src.startsWith("assets/") ? `/${src}` : null;
  const entry = path ? LIBRARY[path] : undefined;
  if (path && entry) {
    const usable = entry.avif.filter((width) => width <= Math.max(need, entry.avif[0]));
    // and the first copy past the need, so a placement wider than its last measure still gets enough
    const next = entry.avif.find((width) => width > need);
    const widths = next ? [...usable, next] : usable;
    const base = path.replace(/^\/assets\//, "/assets/sizes/").replace(/\.[a-z0-9]+$/i, "");
    return {
      src: entry.fallback,
      sizes: slot.sizes,
      avif: [...new Set(widths)].map((width) => `${base}-${width}.avif ${width}w`).join(", "),
    };
  }

  // beehiiv
  const beehiiv = BEEHIIV.exec(src);
  if (beehiiv) {
    // An animated GIF (half the issues' thumbnails, 13–45 MB each): beehiiv's
    // CDN refuses to resize an animation that large, so it is sent as it is,
    // moving, as before; GIF_THUMBNAILS = "still" sends its first frame
    // instead, resized (about 20 KB), at the cost of the movement
    if (isGif(beehiiv[1]) && GIF_THUMBNAILS === "original") return { src };
    const still = isGif(beehiiv[1]) ? ",anim=false" : "";
    const at = (width?: number) => `https://media.beehiiv.com/cdn-cgi/image/fit=scale-down,format=auto,onerror=redirect,quality=82${still}${width ? `,width=${width}` : ""}/${beehiiv[1]}`;
    // beehiiv's thumbnails are 1,200px wide; scale-down never enlarges one smaller
    const widths = widthsUpTo(Math.min(need, 1200));
    return { src: at(Math.min(need, 1200)), srcset: widths.map((width) => `${at(width)} ${width}w`).join(", "), sizes: slot.sizes };
  }

  return { src: path ?? src };
}

/** beehiiv's picture at its own size in a modern format, for a place sized by the picture itself (an issue's cover); an animated GIF as it is */
export function beehiivOriginal(src: string): string {
  const beehiiv = BEEHIIV.exec(src);
  if (!beehiiv || isGif(beehiiv[1])) return src;
  return `https://media.beehiiv.com/cdn-cgi/image/format=auto,onerror=redirect,quality=86/${beehiiv[1]}`;
}
