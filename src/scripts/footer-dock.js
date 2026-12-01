// -----------------------------------------
// ADDD — the footer dock: the nav bar unfolding into the footer
// -----------------------------------------
//
// (2026-11-30, at the user's word; the fourth pass 2026-12-01.) The
// footer (Footer.astro) is the nav bar opened out. Each page ends in a
// stretch of scroll of its own (FooterDock.astro, the "run"). The bar is
// already dark as the black closing call comes up the screen
// (data-nav-dark-ahead, nav.js); over the run
//
//   1. the site's red slides down from the top behind the bar, one sheet
//      moved by transform, meeting the red of the run rising from below;
//   2. the bar draws in towards the middle, to the modules' width,
//      without moving up or down, its middle items (the feature block,
//      the toggles and links) folding away into it (--nav-fold,
//      footer.css), so only the logo and Contact are left at its ends;
//   3. the modules come down off the bar's foot, the dropdown's narrow
//      seam opening between them, and open downward one after another,
//      row by row and left to right;
//   4. what each module holds comes out after it opens, part by part.
//
// Every step is a pure function of one number, the run's progress, which
// eases softly after the scroll (SCRUB), so a turn of the scroll part-way
// runs it back from exactly where it is, and nothing is left to a timer.
// Past the run, a footer taller than the screen (a phone's) is read by
// the scroll: the modules and the bar over them go up together, one for
// one. With reduced motion nothing travels: the red and the modules fade
// in, and the bar is set in its place at once, under the fade.
//
// Performance: the red sheet and the parts move by transform and opacity
// alone, the modules open by clip-path (small boxes), each value written
// only when it changes; the bar's box is the small fixed box the nav's
// own morph already moves. Nothing is read from the layout while the page
// scrolls: every size is measured on ScrollTrigger's refresh.

import "./gsap-setup.js";
import { motion } from "./page.js";
import { glideTo } from "./scroll.js";
import { setNavDocked } from "./nav.js";
import { mountDotGrid } from "./dot-field.js";
import { initTextScramble } from "./text-scramble.js";

// the run, as a share of the screen's height: long enough that the
// transformation is read as a movement, not a snap (2026-12-01: longer)
const RUN = { wide: 1.25, narrow: 1.05 };
// how long the progress takes to catch the scroll (s), and how: a soft
// follow, so a flick of the wheel is smoothed into a glide
const SCRUB = 0.9;
const SCRUB_EASE = "power2.out";
// where each step falls in the run (0–1)
const AT = {
  ground: [0, 0.32],
  fold: [0, 0.3],
  draw: [0, 0.46], // the bar's sides drawing in
  gap: [0.26, 0.56], // the modules easing down off the bar, the seam opening
  modules: 0.26, // the first module's start
  row: 0.08, // between rows of modules
  col: 0.04, // between modules in a row
  open: 0.24, // a module's own opening
  parts: 0.07, // its first part, from its start
  partGap: 0.016,
  part: 0.18, // a part's own way out
  end: 0.97, // everything in place by here
};
// the seam between the bar and the modules (px): the dropdown's own,
// read from the stylesheet on refresh
let GAP = 3;
// the margin a footer taller than the screen keeps at its foot (px)
const EDGE = 12;
// how far a part comes down out of the bar's line (px)
const EMERGE = 10;

// the bar drawing in: an unhurried start, a long, even settle
CustomEase.create("dockDraw", "0.45, 0, 0.2, 1");
// a module opening: eased in and out, no snap at either end
CustomEase.create("dockOpen", "0.5, 0, 0.18, 1");

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

export function initFooterDock() {
  const footer = document.querySelector("[data-footer]");
  const nav = document.querySelector("[data-menu-wrap]");
  const bar = nav?.querySelector(".mega-nav__bar");
  if (!footer || !nav || !bar) return;
  document.documentElement.classList.add("has-footer-dock");

  const ground = footer.querySelector("[data-footer-ground]");
  const dotsEl = footer.querySelector("[data-footer-dots]");
  const stage = footer.querySelector("[data-footer-stage]");
  const moduleEls = [...footer.querySelectorAll("[data-foot-module]")];
  const ease = {
    draw: gsap.parseEase("dockDraw"),
    open: gsap.parseEase("dockOpen"),
    fade: gsap.parseEase("power1.inOut"),
    part: gsap.parseEase("power3.out"),
  };
  const seg = (p, a, b, fn) => fn(clamp01((p - a) / (b - a)));

  mountDotGrid(dotsEl);
  initTextScramble(footer);

  const state = { p: 0 };
  let trigger = null;
  let spacer = null;
  let docked = false;
  let easing = null;
  let wide = true;
  let past = 0;
  // measured on refresh
  const geo = { vw: 0, vh: 0, run: 0, over: 0, rest: { top: 0, side: 0, h: 0, r: 0, inner: 0 }, to: { top: 0, left: 0, right: 0 } };
  // the modules, in the order they open: { el, h, s, parts }
  let modules = [];
  const written = new Map();
  const write = (el, prop, value) => {
    let own = written.get(el);
    if (!own) written.set(el, (own = {}));
    if (own[prop] === value) return;
    own[prop] = value;
    if (prop.startsWith("--")) el.style.setProperty(prop, value);
    else el.style[prop] = value;
  };

  // the bar back to the stylesheet's own values (and the nav's morph)
  function releaseBar() {
    ["top", "left", "right"].forEach((p) => nav.style.removeProperty(p));
    ["--nav-height", "--grid-margin", "--nav-bar-radius", "--nav-fold"].forEach((p) => bar.style.removeProperty(p));
    written.delete(nav);
    written.delete(bar);
  }

  // Everything closed: the red gone, every module folded to nothing
  // (which takes its hit area with it), the parts in the bar.
  function closeAll() {
    write(ground, "opacity", "0");
    modules.forEach((m) => {
      write(m.el, "clipPath", "inset(0px 0px 100% 0px)");
      m.parts.forEach((el) => {
        write(el, "opacity", "0");
        write(el, "transform", `translate3d(0, ${-EMERGE}px, 0)`);
      });
    });
  }

  function measure() {
    releaseBar();
    written.clear();
    wide = window.matchMedia("(min-width: 992px)").matches;
    geo.vw = document.documentElement.clientWidth;
    geo.vh = window.innerHeight;
    const css = getComputedStyle(nav);
    geo.rest.top = parseFloat(css.top) || 0;
    geo.rest.side = parseFloat(css.left) || 0;
    geo.rest.h = bar.offsetHeight;
    geo.rest.r = parseFloat(getComputedStyle(bar).borderTopLeftRadius) || 0;
    // the grid's margin inside the bar as it stands (nothing on the
    // floating bar, whose blocks are measured from its own edges)
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;width:var(--grid-margin);height:0";
    bar.append(probe);
    geo.rest.inner = probe.offsetWidth;
    probe.remove();

    // the modules where they stand: under the bar, the seam apart; taller
    // than the screen, the rest read by the scroll
    GAP = parseFloat(getComputedStyle(stage).rowGap) || GAP;
    stage.style.transform = "";
    moduleEls.forEach((el) => (el.style.clipPath = ""));
    const total = stage.offsetHeight;
    // Below 992px the bar's visible block is inset in a ring of its own
    // (nav.css, .mega-nav__container's padding): the block, not the ring,
    // is what lines up with the modules' edges, the seam above them
    const ring = parseFloat(getComputedStyle(bar.querySelector(".mega-nav__container") || bar).paddingTop) || 0;
    const top = Math.round(geo.rest.top + geo.rest.h - ring + GAP);
    footer.style.setProperty("--fc-top", `${top}px`);
    const r = stage.getBoundingClientRect();
    geo.to = { top, left: r.left - ring, right: geo.vw - r.right - ring };
    geo.over = Math.max(0, Math.ceil(top + total + EDGE - geo.vh));
    // their order: by rows, then left to right, each row a beat after the
    // one above and each module a half-beat after the one beside it, the
    // whole fitted to end by AT.end
    const boxes = moduleEls.map((el) => ({ el, r: el.getBoundingClientRect() }));
    const rows = [...new Set(boxes.map((b) => Math.round(b.r.top)))].sort((a, b) => a - b);
    const placed = boxes.map((b) => {
      const row = rows.indexOf(Math.round(b.r.top));
      const col = boxes.filter((o) => Math.round(o.r.top) === Math.round(b.r.top) && o.r.left < b.r.left).length;
      return { el: b.el, h: b.r.height, raw: row * AT.row + col * AT.col, parts: [...b.el.querySelectorAll("[data-foot-part]")] };
    });
    const tail = (m) => m.raw + Math.max(AT.open, AT.parts + Math.max(0, m.parts.length - 1) * AT.partGap + AT.part);
    const span = Math.max(...placed.map(tail));
    const fit = Math.min(1, (AT.end - AT.modules) / span);
    modules = placed.map((m) => ({ ...m, s: AT.modules + m.raw * fit, k: fit }));

    geo.run = Math.round(geo.vh * (wide ? RUN.wide : RUN.narrow));
    // The run's height, on the root, not on a page's spacer: it is the
    // footer's and the screen's alone, so it is known before a page
    // arrives, and an incoming page's spacer is laid out at its height
    // from the start. Set on a page's own spacer as it bound, it grew the
    // page after the page had been measured, under its entrance, and
    // every trigger on it was measured late (the Book a Call float's,
    // 2026-12-01).
    document.documentElement.style.setProperty("--footer-dock-h", `${geo.run + geo.over}px`);
  }

  // the bar at draw (sides) and fold, where it always is; past the run
  // lifted with the panel
  function paintBar(draw, fold) {
    const { rest, to } = geo;
    const left = lerp(rest.side, to.left, draw);
    const right = lerp(rest.side, to.right, draw);
    const top = rest.top - past;
    write(nav, "top", `${top.toFixed(2)}px`);
    write(nav, "left", `${left.toFixed(2)}px`);
    write(nav, "right", `${right.toFixed(2)}px`);
    // the blocks inside measured as they were, then from the card's edges
    write(bar, "--grid-margin", `${lerp(rest.inner, Math.min(rest.inner, 16), draw).toFixed(2)}px`);
    write(bar, "--nav-bar-radius", `${lerp(rest.r, 1, draw).toFixed(2)}px`);
    write(bar, "--nav-fold", fold.toFixed(3));
  }

  function paint() {
    const p = state.p;
    if (p <= 0.0005) {
      if (docked) {
        docked = false;
        setNavDocked(false);
        releaseBar();
      }
      closeAll();
      footer.classList.remove("is--moving");
      return;
    }
    if (!docked) {
      docked = true;
      setNavDocked(true);
    }
    // layers of their own while it moves, none at rest (open or closed)
    footer.classList.toggle("is--moving", p < 0.999);
    if (motion.reduced) {
      write(stage, "transform", past ? `translate3d(0, ${(-past).toFixed(2)}px, 0)` : "");
      return paintReduced(p);
    }

    // the red: one sheet slid down from the top behind the bar, by
    // transform alone, rather than faded over the page (2026-12-01)
    const sheet = seg(p, ...AT.ground, ease.draw);
    write(ground, "opacity", sheet > 0 ? "1" : "0");
    write(ground, "transform", sheet >= 1 ? "" : `translate3d(0, ${(-100 * (1 - sheet)).toFixed(2)}%, 0)`);
    paintBar(seg(p, ...AT.draw, ease.draw), seg(p, ...AT.fold, ease.fade));

    // the modules under the bar's foot, tucked up under it at first and
    // eased down off it, so the seam opens; each opening downward in turn,
    // what it holds coming out after it
    const gap = seg(p, ...AT.gap, ease.draw);
    const lift = GAP * (1 - gap) + past;
    write(stage, "transform", lift ? `translate3d(0, ${(-lift).toFixed(2)}px, 0)` : "");
    modules.forEach((m) => {
      const open = seg(p, m.s, m.s + AT.open * m.k, ease.open);
      write(m.el, "clipPath", open <= 0 ? "inset(0px 0px 100% 0px)" : open >= 1 ? "none" : `inset(0px 0px ${(m.h * (1 - open)).toFixed(1)}px 0px)`);
      m.parts.forEach((el, i) => {
        const a = m.s + (AT.parts + i * AT.partGap) * m.k;
        const t = seg(p, a, a + AT.part * m.k, ease.part);
        write(el, "opacity", t >= 1 ? "" : t.toFixed(3));
        write(el, "transform", t >= 1 ? "" : `translate3d(0, ${(-EMERGE * (1 - t)).toFixed(2)}px, 0)`);
      });
    });
  }

  // reduced motion: the black and the card faded in; the bar set on the
  // card at once, while the black is coming up over the page
  function paintReduced(p) {
    const g = seg(p, 0.05, 0.3, ease.fade);
    const c = seg(p, 0.3, 0.55, ease.fade);
    write(ground, "transform", "");
    write(ground, "opacity", g.toFixed(3));
    const on = p >= 0.18 ? 1 : 0;
    paintBar(on, on);
    modules.forEach((m) => {
      write(m.el, "clipPath", c > 0 ? "none" : "inset(0px 0px 100% 0px)");
      write(m.el, "opacity", c >= 1 ? "" : c.toFixed(3));
      m.parts.forEach((el) => {
        write(el, "opacity", "");
        write(el, "transform", "");
      });
    });
  }

  // the scroll into the run: the progress eased after it; past it, the
  // card and the bar on it moved up, one for one
  function follow(d, immediate = false) {
    const target = geo.run ? clamp01(d / geo.run) : 0;
    const nextPast = Math.min(geo.over, Math.max(0, d - geo.run));
    const moved = nextPast !== past;
    past = nextPast;
    if (immediate || motion.reduced) {
      easing?.kill();
      easing = null;
      state.p = target;
      paint();
      return;
    }
    if (target === state.p) {
      if (moved && !easing?.isActive()) paint();
      return;
    }
    easing?.kill();
    easing = gsap.to(state, { p: target, duration: SCRUB, ease: SCRUB_EASE, onUpdate: paint });
  }

  function bind(container) {
    trigger?.kill();
    trigger = null;
    easing?.kill();
    easing = null;
    state.p = 0;
    past = 0;
    paint();
    spacer = container?.querySelector("[data-footer-dock]") || null;
    footer.classList.toggle("is--live", !!spacer);
    if (!spacer) return;
    measure();
    closeAll();
    trigger = ScrollTrigger.create({
      trigger: spacer,
      start: "top bottom",
      end: "bottom bottom",
      // after everything above it has been measured
      refreshPriority: -1,
      onUpdate: (self) => follow(self.scroll() - self.start),
      onRefresh: (self) => {
        closeAll();
        follow(self.scroll() - self.start, true);
      },
    });
    follow(trigger.scroll() - trigger.start, true);
  }

  // Sized before the triggers are measured: the bar's own values are
  // taken back first, so the nav measures itself clean (nav.js), and the
  // run is set to the screen and the card's height.
  ScrollTrigger.addEventListener("refreshInit", () => {
    if (spacer) measure();
  });
  // sized once now, before the first page binds
  measure();
  releaseBar();
  window.addEventListener("resize", () => !spacer && measure(), { passive: true });

  // Keyboard: focus coming into a closed or partly drawn footer takes the
  // page to its end, where the footer is open (and, on a card taller than
  // the screen, far enough on to show what has the focus).
  footer.addEventListener("focusin", (e) => {
    if (!trigger) return;
    let y = trigger.start + geo.run;
    if (geo.over) {
      const inStage = e.target.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      y += Math.min(geo.over, Math.max(0, inStage + geo.to.top - geo.vh * 0.6));
    }
    if (Math.abs(window.scrollY - y) > 2) glideTo(y, { force: true });
  });

  barba.hooks.beforeEnter((data) => bind(data?.next?.container));
  barba.hooks.afterLeave(() => bind(null));
}
