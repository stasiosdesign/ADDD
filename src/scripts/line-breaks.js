// -----------------------------------------
// ADDD — a heading's own line breaks, kept where they fit
// -----------------------------------------
//
// (2026-11-29, the mobile design pass, at the user's word.) A heading or
// statement in the Studio may be written over several lines: a line break
// typed into it is the editor saying where a line should end. Each break is
// kept wherever every one of the heading's lines fits the column on one
// line; where any would have to wrap (a phone, as a rule, for a heading
// composed on desktop), the heading lets its breaks go and is balanced by
// the browser instead (styles.css, text-wrap: balance), so a deliberate
// composition never turns into a ragged one ("Find the / right workflow /
// for early-stage / design."). The decision is the heading's own, measured:
// nothing here knows a copy or a width.
//
//   data-breaks="kept"   the breaks stand (white-space: pre-line)
//   data-breaks="loose"  they are spaces, the lines balanced
//
// A component that sets each of a heading's lines in an element of its own
// (Before Revit's hero: a span per line) marks each [data-line]; they are
// the heading's lines in the same way, inline where they are let go.
//
// A heading with a turning word (the homepage's hero, word-cycle.js) is
// measured as if its widest word stood there, so a break that holds for
// one word never gives way when the next comes round.
//
// Measured on mount, when the fonts have come and when a heading's width
// changes (a ResizeObserver), never per frame and never on scroll. Undone
// with the page (registerPageCleanup).

import { registerPageCleanup } from "./page.js";

const HEADINGS = 'h1, h2, h3, h4, .h1, .h2, .h3, .h4, .statement, [class*="__heading"], [class*="__title"], [class*="__statement"]';

// The lines a heading is set on: its text's line boxes, by their tops
function lineTops(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const tops = [];
  for (const rect of range.getClientRects()) {
    if (!rect.width) continue;
    if (!tops.some((t) => Math.abs(t - rect.top) < rect.height / 2)) tops.push(rect.top);
  }
  return tops.length;
}

// How much wider the turning word's widest form is than the one shown
let canvas = null;
function cycleExtra(el) {
  const cycle = el.querySelector("[data-word-cycle]");
  if (!cycle) return 0;
  const words = (cycle.dataset.wordCycle || "").split("|");
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const cs = getComputedStyle(cycle);
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const shown = ctx.measureText(cycle.textContent).width;
  return Math.max(0, ...words.map((w) => ctx.measureText(w).width - shown));
}

// A hyphenated word in a heading is one piece: below 992px the browser may
// otherwise end a line inside it ("for early- / stage design."). Each is
// wrapped in a span that styles.css keeps whole there (.u-nowrap); its
// letters are the text's own, so nothing about the type changes.
function keepHyphenatedWhole(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (/\w-\w/.test(walker.currentNode.data)) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.classList.contains("u-nowrap")) continue;
    const parts = node.data.split(/(\S*\w-\w\S*)/);
    const frag = document.createDocumentFragment();
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2) {
        const span = document.createElement("span");
        span.className = "u-nowrap";
        span.textContent = part;
        frag.append(span);
      } else frag.append(part);
    });
    node.replaceWith(frag);
  }
}

export function initLineBreaks(container) {
  // below 992px only, where it is used: desktop's text stays exactly as
  // written, untouched by an added span
  const narrow = window.matchMedia("(max-width: 991px)");
  const wrapHyphens = () => narrow.matches && container.querySelectorAll(HEADINGS).forEach(keepHyphenatedWhole);
  wrapHyphens();
  narrow.addEventListener("change", wrapHyphens);
  const lineEls = (el) => el.querySelectorAll(":scope > [data-line]");
  // a break the copy holds: a newline between words in one run of text,
  // not the markup's own indentation between two elements
  const writtenBreak = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (/\S[^\S\n]*\n\s*\S/.test(walker.currentNode.data)) return true;
    return false;
  };
  const headings = [...container.querySelectorAll(HEADINGS)].filter((el) =>
    (lineEls(el).length > 1 || writtenBreak(el)) && !el.querySelector(HEADINGS)
  );
  if (!headings.length) {
    registerPageCleanup(() => narrow.removeEventListener("change", wrapHyphens));
    return;
  }

  const decide = (el) => {
    el.dataset.breaks = "kept";
    const segments = lineEls(el).length || el.textContent.trim().split(/\s*\n\s*/).filter(Boolean).length;
    let loose = lineTops(el) > segments;
    // room for the turning word's widest form on the line it stands on
    const extra = loose ? 0 : cycleExtra(el);
    if (extra) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = el.getBoundingClientRect();
      const right = Math.max(...[...range.getClientRects()].map((r) => r.right));
      loose = right + extra > box.right + 0.5;
    }
    el.dataset.breaks = loose ? "loose" : "kept";
  };
  const decideAll = () => headings.forEach(decide);

  decideAll();
  document.fonts?.ready.then(decideAll);

  const widths = new WeakMap();
  let frame = 0;
  const observer = new ResizeObserver((entries) => {
    const changed = entries.filter((e) => {
      const w = Math.round(e.contentRect.width);
      if (widths.get(e.target) === w) return false;
      widths.set(e.target, w);
      return true;
    });
    if (!changed.length) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => changed.forEach((e) => decide(e.target)));
  });
  headings.forEach((el) => observer.observe(el));

  registerPageCleanup(() => {
    narrow.removeEventListener("change", wrapHyphens);
    observer.disconnect();
    cancelAnimationFrame(frame);
    headings.forEach((el) => delete el.dataset.breaks);
  });
}
