/* The pages' sharing pictures (Open Graph, 2026-11-30): one 1200 x 630
   JPEG per main page, in public/assets/images/og/, which BaseLayout.astro
   names for each page (src/seo.ts, OG_CARDS). Remade by hand when a page's
   picture should change:

     npm run dev            (the site on 4321: its fonts load there)
     node scripts/og/render.mjs [name …]

   The homepage's is the hero's own field of words, the one the logo intro
   opens on, filling the picture, with the round ADDD logo at its centre.
   Every other page's is one card: the site's paper ground and dot grid, the
   round logo, a red label, the page's name in Parabolica and one line of
   what it is, and beside it, framed, that page's own picture: its hero's
   figure (rendered from the page itself), a photograph from the site's
   library, three report covers, the software marks the site uses. The legal
   pages have no picture. Composed in the site's own stylesheet, so the type
   is the site's. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./chrome.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "public", "assets", "images", "og");
const SITE = process.env.OG_SITE || "http://localhost:4321";
const W = 1200;
const H = 630;

// The report covers for the Reports card: the reports' own pictures, from the built site
const reportCovers = () => {
  try {
    const html = readFileSync(join(ROOT, "dist", "reports.html"), "utf8");
    return [...html.matchAll(/class="insight-card__cover" src="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")).slice(0, 3);
  } catch {
    return [];
  }
};

/** What each card says and shows. picture: a figure captured from the page, or images */
const CARDS = {
  about: { label: "About ADDD", title: "Better technology decisions", line: "Independent research and advice on AEC technology, founded by Allister Lewis.", picture: { photo: "/assets/images/allister-headshot-bw-crop.webp", position: "50% 20%" } },
  "workshops-audits": { label: "Service", title: "Workflow Workshop", line: "A half-day workshop that maps how work moves around your practice.", picture: { figure: "/workshops-audits", selector: ".br-hero__figure" } },
  "before-revit": { label: "Service", title: "Early Stage Design", line: "The tools and workflow that connect concept design to Revit or Archicad.", picture: { figure: "/before-revit", selector: ".br-hero__figure" } },
  "technology-blueprint": { label: "Service", title: "Technology Blueprint", line: "A practice-wide technology strategy, from software and data to AI.", picture: { figure: "/technology-blueprint", selector: ".bp-hero__figure" } },
  advisory: { label: "Service", title: "Ongoing Advisory", line: "Regular strategic guidance on AI, BIM, software and workflows.", picture: { figure: "/advisory", selector: ".br-hero__figure" } },
  "software-licensing-audit": { label: "Service", title: "Software & Licensing Audit", line: "What your practice pays for in software, set against what it uses.", picture: { marks: ["adobe.svg", "rhino-icon.svg", "bluebeam-mark.svg", "figma.svg", "notion.svg", "slack.svg", "chatgpt.svg", "google.svg"] } },
  "tech-firms": { label: "For technology companies", title: "AEC Tech Partners", line: "Show architects where your technology fits.", picture: { photo: "/assets/images/conference-keynote-landscape.webp", position: "50% 40%" } },
  "stack-diagnostic": { label: "Free resource", title: "Free Tech Stacks", line: "Curated combinations of software for specific architectural workflows.", picture: { figure: "/stack-diagnostic", selector: ".sd__stage", crop: true, right: 0.62 } },
  reports: { label: "Research", title: "Reports & Guides", line: "Independent research on AI, BIM, software and workflows in practice.", picture: { covers: true } },
  newsletter: { label: "Newsletter", title: "ADDDitive", line: "The Process of Architecture: the people, process and projects behind it.", picture: { photo: "/assets/images/allister-keynote-stage-crop.webp", position: "50% 30%" } },
  contact: { label: "Contact", title: "Talk to ADDD", line: "Tell us what you need, or book a call.", picture: { photo: "/assets/images/allister-gesture-warm-crop.webp", position: "50% 25%" } },
  "privacy-policy": { label: "Legal", title: "Privacy Policy", line: "How ADDD collects, uses and looks after your personal information." },
  terms: { label: "Legal", title: "Terms and Conditions", line: "The terms for using the ADDD website, the ADDD Database and ADDDitive." },
};

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// The page's figure, rendered as the page draws it (its own scripts, at a
// laptop's width), as a PNG data URL
async function captureFigure(page, { figure, selector, crop, right }) {
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await page.goto(`${SITE}${figure}`, 7000);
  // (crop: no further than the window's foot; right: only the element's right part, past its words)
  const rect = await page.eval(`(() => {
    document.querySelectorAll('.mega-nav, [data-nav], .nav-wrap').forEach((el) => el.style.visibility = 'hidden');
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const keep = ${right ?? 1};
    return { x: r.left + scrollX + r.width * (1 - keep), y: r.top + scrollY, width: r.width * keep, height: ${crop ? "Math.min(r.height, 900 - r.top)" : "r.height"} };
  })()`);
  if (!rect || !rect.width || !rect.height) throw new Error(`no ${selector} on ${figure}`);
  const { data } = await page.send("Page.captureScreenshot", { format: "png", clip: { ...rect, scale: 1 }, captureBeyondViewport: true });
  await page.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  return `data:image/png;base64,${data}`;
}

function pictureHtml(picture, figureSrc) {
  if (!picture) return "";
  if (figureSrc) return `<div class="og-pic is--figure"><img src="${figureSrc}" alt=""></div>`;
  if (picture.photo) return `<div class="og-pic"><img src="${picture.photo}" alt="" style="object-position:${picture.position ?? "50% 50%"}"></div>`;
  if (picture.marks) return `<div class="og-pic is--marks">${picture.marks.map((m) => `<span><img src="/assets/logos/software/${m}" alt=""></span>`).join("")}</div>`;
  if (picture.covers) {
    const covers = reportCovers();
    return `<div class="og-pic is--covers">${covers.map((src, i) => `<img class="og-cover" style="--i:${i}" src="${src}" alt="">`).join("")}</div>`;
  }
  return "";
}

const CARD_CSS = `
  html, body { margin: 0 !important; width: ${W}px; height: ${H}px; overflow: hidden !important; background: #f3f3f1 !important; }
  body > :not(.og-card):not(style) { display: none !important; }
  .og-card { position: fixed; inset: 0; width: ${W}px; height: ${H}px; box-sizing: border-box; padding: 64px; display: grid; grid-template-columns: 1fr 496px; column-gap: 56px; z-index: 10;
    background-color: #f3f3f1; background-image: radial-gradient(circle, rgb(10 10 10 / 0.16) 1.1px, transparent 1.4px); background-size: 24px 24px; background-position: 12px 12px; color: #0a0a0a; }
  .og-card.is--plain { grid-template-columns: 1fr; }
  .og-text { display: flex; flex-direction: column; min-width: 0; }
  .og-logo { width: 64px; height: 64px; }
  .og-label { margin-top: auto; font-family: var(--font-mono); font-size: 19px; letter-spacing: 0.06em; text-transform: uppercase; color: #C40000; }
  .og-title { margin: 18px 0 0; font-family: var(--font-display); font-weight: 400; font-size: 78px; line-height: 1.02; letter-spacing: -0.025em; text-wrap: balance; }
  .og-card.is--plain .og-title { font-size: 92px; max-width: 900px; }
  .og-line { margin: 22px 0 0; max-width: 560px; font-family: var(--font-body); font-size: 27px; line-height: 1.32; color: #555; text-wrap: pretty; }
  .og-pic { position: relative; overflow: hidden; border-radius: 6px; background: #e6e6e4; box-shadow: 0 0 0 1px rgb(10 10 10 / 0.08); }
  .og-pic > img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .og-pic.is--figure { background: #0b0b0b; }
  .og-pic.is--marks { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 1fr); gap: 1px; background: rgb(10 10 10 / 0.08); }
  .og-pic.is--marks > span { display: grid; place-items: center; background: #fbfbfb; }
  .og-pic.is--marks img { width: 56px; height: 56px; object-fit: contain; }
  .og-pic.is--covers { background: #e9e7e3; }
  .og-pic.is--covers > img.og-cover { position: absolute; top: 50%; left: 50%; width: 206px; height: auto; object-fit: contain; border-radius: 2px; box-shadow: 0 14px 34px rgb(0 0 0 / 0.28);
    transform: translate(calc(-50% + (var(--i) - 1) * 128px), calc(-50% + (var(--i) - 1) * 8px)) rotate(calc((var(--i) - 1) * 5deg)); }
  .og-pic.is--covers > img.og-cover[style*="--i:1"] { z-index: 2; width: 226px; transform: translate(-50%, -50%); }
`;

async function renderCard(page, card) {
  const figureSrc = card.picture?.figure ? await captureFigure(page, card.picture) : null;
  await page.goto(`${SITE}/404`, 1500);
  await page.eval(`(async () => {
    const style = document.createElement('style');
    style.textContent = ${JSON.stringify(CARD_CSS)};
    document.head.appendChild(style);
    const card = document.createElement('div');
    card.className = 'og-card${card.picture ? "" : " is--plain"}';
    card.innerHTML = ${JSON.stringify(`
      <div class="og-text">
        <img class="og-logo" src="/assets/logo.svg" alt="">
        <p class="og-label">${escapeHtml(card.label)}</p>
        <h1 class="og-title">${escapeHtml(card.title)}</h1>
        <p class="og-line">${escapeHtml(card.line)}</p>
      </div>
      ${pictureHtml(card.picture, figureSrc)}`)};
    document.body.appendChild(card);
    await document.fonts.ready;
    await Promise.all([...card.querySelectorAll('img')].map((img) => img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })));
  })()`);
  await page.sleep(400);
  return page.shot({ quality: 86 });
}

async function renderHome(page) {
  await page.goto(`${SITE}/`, 6000);
  await page.eval(`(() => {
    const media = document.querySelector('.hero__media');
    document.body.appendChild(media);
    const style = document.createElement('style');
    style.textContent = \`
      html, body { background: #f0f0f0 !important; overflow: hidden !important; }
      body > :not(.hero__media):not(.og-logo):not(.og-clear):not(style) { display: none !important; }
      .hero__media { position: fixed !important; inset: 0 !important; width: ${W}px !important; height: ${H}px !important; margin: 0 !important; z-index: 1; }
      .og-clear { position: fixed; left: 50%; top: 50%; width: 420px; height: 420px; transform: translate(-50%, -50%); border-radius: 50%; z-index: 2;
        background: radial-gradient(closest-side, #f0f0f0 62%, rgb(240 240 240 / 0.85) 74%, rgb(240 240 240 / 0) 100%); }
      .og-logo { position: fixed; left: 50%; top: 50%; width: 252px; height: 252px; transform: translate(-50%, -50%); z-index: 3; }
    \`;
    document.head.appendChild(style);
    const clear = document.createElement('div');
    clear.className = 'og-clear';
    const logo = document.createElement('img');
    logo.className = 'og-logo';
    logo.src = '/assets/logo.svg';
    document.body.append(clear, logo);
    window.dispatchEvent(new Event('resize'));
  })()`);
  await page.sleep(3000);
  return page.shot({ quality: 86 });
}

const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const page = await launch({ width: W, height: H });
try {
  // the logo intro is the homepage's first visit only: never in a picture
  await page.onNewDocument(`try { sessionStorage.setItem("addd:intro", "played") } catch {}`);
  if (!only.length || only.includes("home")) {
    writeFileSync(join(OUT, "og-home.jpg"), await renderHome(page));
    console.log("og-home.jpg");
  }
  for (const [name, card] of Object.entries(CARDS)) {
    if (only.length && !only.includes(name)) continue;
    writeFileSync(join(OUT, `og-${name}.jpg`), await renderCard(page, card));
    console.log(`og-${name}.jpg`);
  }
} finally {
  await page.close();
}
