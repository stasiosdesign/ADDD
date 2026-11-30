// -----------------------------------------
// ADDD — the problem cards' figures
// -----------------------------------------
//
// The service pages' problem cards (ProblemCard.astro) each draw a Hairline
// figure on their field of dots (@lucasmarkes/hairline), named by the
// host's data-problem-figure: the Workflow Workshop's and Early Stage
// Design's turntable, format and plug; the Software & Licensing Audit's
// lockers, stack, padlock and plot (2026-11-30); and the homepage's own
// three, drawn for its cost cards on the vendored kernel (cost-figures.js,
// generated from source-assets/hairline/cost/): overlap, datum and islands
// (2026-11-30), mounted here as the package mounts its figures. Each
// is mounted with the page and taken down with it (registerPageCleanup), so
// a figure never outlives its page, as the holding page's is
// (holding-figure.js). Their colours are the card's own field (styles.css,
// "Problem figures": the --hairline-* palette), so a figure's plates are
// the field it stands on.

import { turntable, format, plug, lockers, stack, padlock, plot } from "@lucasmarkes/hairline";
import { HL } from "./vendor/hairline-kernel.js";
import { COST_FIGURES } from "./cost-figures.js";
import { registerPageCleanup } from "./page.js";

const FIGURES = { turntable, format, plug, lockers, stack, padlock, plot };
// how strongly the figures answer the pointer (0 subtle, 1 strong)
const INTENSITY = 0.8;

// A figure of our own (a hairline-create figure: { name, range, mount }),
// mounted as the package mounts its own: the host gets the package's
// attributes and an svg in the 400 × 320 frame, and the intensity is read
// on the figure's range. The read-out stays unseen, as the package's does.
function mountOwn(spec, el, { intensity, label }) {
  HL.inject(document);
  const [lo, mid, hi] = spec.range;
  const value = intensity <= 0.5 ? lo + (intensity / 0.5) * (mid - lo) : mid + ((intensity - 0.5) / 0.5) * (hi - mid);
  const attrs = { "data-hairline": spec.name, "data-hairline-theme": "light", role: "img", "aria-label": label || spec.means };
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 400 320");
  svg.setAttribute("aria-hidden", "true");
  el.appendChild(svg);
  const engine = spec.mount({ stage: el, svg, read: { textContent: "" } }, value);
  return {
    destroy() {
      engine.destroy();
      svg.remove();
      for (const k of Object.keys(attrs)) el.removeAttribute(k);
    },
  };
}
for (const [name, spec] of Object.entries(COST_FIGURES)) FIGURES[name] = (el, opts) => mountOwn(spec, el, opts);

export function initProblemFigures(container) {
  container.querySelectorAll("[data-problem-figure]").forEach((el) => {
    const draw = FIGURES[el.dataset.problemFigure];
    if (!draw || el.problemFigure) return;
    // the palette is the card's (CSS), so the theme only stops the
    // figure guessing one from the page
    const figure = draw(el, { intensity: INTENSITY, theme: "light", label: el.dataset.label || undefined });
    el.problemFigure = figure;
    registerPageCleanup(() => {
      figure.destroy();
      el.problemFigure = null;
    });
  });
}
