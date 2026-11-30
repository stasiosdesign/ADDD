// The image audit's tables (scripts/images/audit.mjs writes the JSON):
//
//   node scripts/images/report.mjs audit.json [--compare before.json]
//
// 1. Placements: every kind of picture on the site (its element's classes,
//    its Studio field), its widest box at each width, and so the source
//    pixels it needs (the method in src/images/slots.ts: twice the widest
//    box on a tablet or desktop, three times on a phone; a picture cropped
//    by object-fit: cover needs the part it shows), against what it was
//    sent.
// 2. Downloads: each page's picture bytes on each screen, and every
//    picture sent more than half as large again as its box needed.
// With --compare, the downloads of an earlier audit beside these.
import { readFileSync } from "node:fs";

const [file] = process.argv.slice(2);
const at = process.argv.indexOf("--compare");
const before = at > 0 ? JSON.parse(readFileSync(process.argv[at + 1], "utf8")) : null;
const audit = JSON.parse(readFileSync(file, "utf8"));
const kb = (n) => `${Math.round(n / 1024)}K`;

// --- 1. Placements ---------------------------------------------------------
if (audit.measure) {
  const placements = new Map();
  for (const row of audit.measure) {
    if (!row.shown || row.w < 2) continue;
    const id = `${row.kind} ${row.key}${row.field ? ` [${row.field}]` : ""}`;
    const p = placements.get(id) ?? { id, pages: new Set(), byWidth: new Map(), sources: new Map(), fit: row.fit };
    p.pages.add(row.page);
    // the source pixels this box needs at one density: the box, or the part
    // of the picture a cover crop shows
    const aspect = row.nw && row.nh ? row.nw / row.nh : null;
    const across = row.kind === "img" && row.fit === "cover" && aspect ? Math.max(row.w, row.h * aspect) : row.kind === "img" && row.fit === "contain" && aspect ? Math.min(row.w, row.h * aspect) : row.w;
    const prev = p.byWidth.get(row.vw) ?? { w: 0, h: 0, across: 0 };
    p.byWidth.set(row.vw, { w: Math.max(prev.w, row.w), h: Math.max(prev.h, row.h), across: Math.max(prev.across, across) });
    const name = row.src.replace(/^https?:\/\/[^/]+/, "").replace(/^\/images\/[^/]+\/[^/]+\//, "sanity:").slice(0, 90);
    p.sources.set(name, Math.max(p.sources.get(name) ?? 0, row.nw || 0));
    placements.set(id, p);
  }
  console.log("PLACEMENTS: the widest box (CSS px) at each width, and the pixels needed");
  console.log("needs = max(widest at 768+ x 2, widest below 768 x 3); sent = the source's pixels across\n");
  // A sizes attribute from the boxes: in each of the site's ranges, the
  // largest share of the window the picture took (so it is never asked for
  // too small), as vw; past 1920, where the scaling stops, its width there
  // in px when it stopped growing with the window
  const RANGES = [[1920, Infinity], [992, 1919], [768, 991], [480, 767], [0, 479]];
  const sizesOf = (byWidth) => {
    const parts = [];
    for (const [lo, hi] of RANGES) {
      const inRange = [...byWidth].filter(([vw]) => vw >= lo && vw <= hi);
      if (!inRange.length) continue;
      let value;
      if (lo === 1920) {
        const at1920 = byWidth.get(1920)?.across ?? 0;
        const at2560 = byWidth.get(2560)?.across ?? 0;
        value = at2560 > at1920 * 1.05 ? `${Math.ceil((at2560 / 2560) * 100)}vw` : `${Math.ceil(at1920)}px`;
      } else value = `${Math.ceil(Math.max(...inRange.map(([vw, v]) => (v.across / vw) * 100)))}vw`;
      parts.push(lo ? `(min-width: ${lo}px) ${value}` : value);
    }
    return parts.join(", ");
  };
  const rows = [...placements.values()].map((p) => {
    // the widest on a tablet or desktop, up to a 1920px window (the method)
    const big = Math.max(0, ...[...p.byWidth].filter(([vw]) => vw >= 768 && vw <= 1920).map(([, v]) => v.across));
    const phone = Math.max(0, ...[...p.byWidth].filter(([vw]) => vw < 768).map(([, v]) => v.across));
    const needs = Math.ceil(Math.max(big * 2, phone * 3));
    const sent = Math.max(0, ...p.sources.values());
    return { ...p, big, phone, needs, sent };
  });
  rows.sort((a, b) => b.needs - a.needs);
  for (const p of rows) {
    const widths = [...p.byWidth].sort((a, b) => a[0] - b[0]).map(([vw, v]) => `${vw}:${Math.round(v.w)}x${Math.round(v.h)}`).join(" ");
    const ratio = p.sent && p.needs ? (p.sent / p.needs).toFixed(2) : "-";
    console.log(`${p.id}\n  sizes="${sizesOf(p.byWidth)}"\n  fit ${p.fit} | pages ${[...p.pages].slice(0, 4).join(" ")}${p.pages.size > 4 ? ` +${p.pages.size - 4}` : ""}\n  widest ${Math.round(p.big)} (768+), ${Math.round(p.phone)} (phone) -> needs ${p.needs} px | sent ${p.sent} px (${ratio}x)\n  ${widths}\n  sources: ${[...p.sources].slice(0, 3).map(([s, w]) => `${s} (${w})`).join(", ")}${p.sources.size > 3 ? ` +${p.sources.size - 3}` : ""}\n`);
  }
}

// --- 2. Downloads ------------------------------------------------------------
const totals = (transfer) => {
  const out = new Map();
  for (const r of transfer ?? []) {
    const key = `${r.screen}|${r.page}`;
    out.set(key, (out.get(key) ?? 0) + r.bytes);
  }
  return out;
};
if (audit.transfer) {
  const now = totals(audit.transfer);
  const then = before ? totals(before.transfer) : null;
  const screens = [...new Set(audit.transfer.map((r) => r.screen))];
  console.log(`DOWNLOADS: picture bytes per page${then ? " (before -> after)" : ""}\n`);
  console.log(["page", ...screens].join("\t"));
  for (const page of audit.pages) {
    console.log([page, ...screens.map((s) => (then ? `${kb(then.get(`${s}|${page}`) ?? 0)} -> ${kb(now.get(`${s}|${page}`) ?? 0)}` : kb(now.get(`${s}|${page}`) ?? 0)))].join("\t"));
  }
  const sum = (map, s) => [...map].filter(([k]) => k.startsWith(`${s}|`)).reduce((a, [, v]) => a + v, 0);
  console.log(["ALL", ...screens.map((s) => (then ? `${kb(sum(then, s))} -> ${kb(sum(now, s))}` : kb(sum(now, s))))].join("\t"));

  console.log("\nOVERSIZED: sent more than 1.5x the pixels its box needed on that screen\n");
  const seen = new Set();
  for (const r of audit.transfer) {
    if (!r.box) continue;
    const [bw, bh, nw, nh] = r.box;
    if (!bw || !nw) continue;
    const aspect = nh ? nw / nh : 1;
    const needed = Math.max(bw, bh * aspect) * r.dpr;
    const id = `${r.screen} ${r.url.replace(/^https?:\/\/[^/]+/, "").slice(-70)}`;
    if (nw > needed * 1.5 && !seen.has(id)) {
      seen.add(id);
      console.log(`${r.screen}\t${kb(r.bytes)}\tsent ${nw} for ${Math.round(needed)} (${(nw / needed).toFixed(1)}x)\t${r.page}\t${r.url.replace(/^https?:\/\/[^/]+/, "").slice(-80)}`);
    }
  }
}
