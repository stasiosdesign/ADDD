// -----------------------------------------
// ADDD — the footer dock: the nav bar drawn in over the footer
// -----------------------------------------
//
// (2026-11-30, at the user's word; the fifth pass 2026-12-01, simpler.)
// The footer (Footer.astro) lies fixed under the end of every page, on a
// light ground of its own that never moves. Each page ends in a stretch
// of scroll a screen tall (FooterDock.astro, the "run"): as it comes up,
// the page slides off the footer, uncovering it from the foot up, as a
// page lifts off a sheet beneath it; the modules are simply there, in
// their places. The bar, already dark as the black closing call came up
// (data-nav-dark-ahead, nav.js), draws in over it to the modules' width,
// without moving up or down, its middle items folding away (--nav-fold,
// footer.css), so it ends as the footer's top row, the logo and Contact
// at its ends.
//
// The uncovering is the scroll itself, one for one; the bar's drawing in
// is a pure function of the run's progress, eased softly after the
// scroll (SCRUB), so a turn of the scroll part-way runs it back from
// where it is, and nothing is left to a timer. Past the run, a footer
// taller than the screen (a phone's) is read by the scroll: the modules
// and the bar over them go up together. With reduced motion the bar is
// set in its place at once, half-way through the run.
//
// Performance: the uncovering is two transforms (the footer moved down
// to the page's edge and its frame moved back up by as much, so what is
// in it stands still on the screen); the bar's box is the small fixed
// box the nav's own morph already moves. Each value is written only when
// it changes, and nothing is read from the layout while the page
// scrolls: every size is measured on ScrollTrigger's refresh.

import "./gsap-setup.js";
import { motion } from "./page.js";
import { glideTo } from "./scroll.js";
import { setNavDocked } from "./nav.js";
import { mountDotGrid } from "./dot-field.js";
import { initTextScramble } from "./text-scramble.js";

// the run, as a share of the screen's height: one screen, so the footer
// is all uncovered as the page's last pixel leaves the screen
const RUN = 1;
// how long the bar's progress takes to catch the scroll (s), and how: a
// soft follow, so a flick of the wheel is smoothed into a glide
const SCRUB = 0.8;
const SCRUB_EASE = "power2.out";
// where the bar's two steps fall in the run (0–1): its middle folds away
// first, then its sides draw in, settling as the page leaves
const AT = { fold: [0.05, 0.45], draw: [0.1, 0.75] };
// (2026-12-01, at the user's word: the footer must come out of the bar,
// never be there before it) The panel, hidden until the bar has drawn in,
// then slid down out from under the bar's foot, as a drawer from its slot,
// in its own time once the bar is drawn in (the run's progress past
// OPEN.at), and back in under it on the way up (below OPEN.close, a
// margin under, so a pause at the line never flickers it)
const OPEN = { at: 0.8, close: 0.66, in: 0.95, out: 0.45 };
// the fold at which the middle items are gone to the eye (footer.css:
// their opacity, 1 − 2.5 × fold, is nothing from 0.4), and so hidden
const FOLDED = 0.4;
// the margin a footer taller than the screen keeps at its foot (px)
const EDGE = 12;
// the seam between the bar and the modules (px): the dropdown's own,
// read from the stylesheet on refresh
let GAP = 3;

// the bar drawing in: an unhurried start, a long, even settle
CustomEase.create("dockDraw", "0.45, 0, 0.2, 1");

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

export function initFooterDock() {
  const footer = document.querySelector("[data-footer]");
  const nav = document.querySelector("[data-menu-wrap]");
  const bar = nav?.querySelector(".mega-nav__bar");
  if (!footer || !nav || !bar) return;
  document.documentElement.classList.add("has-footer-dock");

  const frame = footer.querySelector("[data-footer-frame]");
  const dotsEl = footer.querySelector("[data-footer-dots]");
  const stage = footer.querySelector("[data-footer-stage]");
  const ease = {
    draw: gsap.parseEase("dockDraw"),
    fade: gsap.parseEase("power1.inOut"),
  };
  const seg = (p, a, b, fn) => fn(clamp01((p - a) / (b - a)));

  mountDotGrid(dotsEl);
  initTextScramble(footer);

  const state = { p: 0 };
  let trigger = null;
  let spacer = null;
  let docked = false;
  let easing = null;
  let past = 0;
  let isFolded = false;
  // the panel's drawer: how far out (0 shut under the bar, 1 out), and
  // what is in it, each part with where it comes in (measured)
  const drawer = { v: 0 };
  let opened = false;
  let drawerTween = null;
  let parts = [];
  // measured on refresh
  const geo = { H: 0, vw: 0, vh: 0, run: 0, over: 0, rest: { top: 0, side: 0, h: 0, r: 0, inner: 0 }, to: { top: 0, left: 0, right: 0 } };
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
    isFolded = false;
    bar.classList.remove("is--folded");
    ["top", "left", "right"].forEach((p) => nav.style.removeProperty(p));
    ["--nav-height", "--grid-margin", "--nav-bar-radius", "--nav-fold"].forEach((p) => bar.style.removeProperty(p));
    written.delete(nav);
    written.delete(bar);
  }

  function measure() {
    releaseBar();
    written.clear();
    footer.style.transform = "";
    frame.style.transform = "";
    stage.style.transform = "";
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

    // the modules under the bar, the seam apart; taller than the screen,
    // the rest read by the scroll
    GAP = parseFloat(getComputedStyle(stage).rowGap) || GAP;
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
    // the drawer's travel: the panel's height on the screen
    geo.H = Math.max(1, Math.min(total, geo.vh - top));
    // its parts come in as they come out from under the bar: the lowest
    // (out first) first, the services' last, each a short fade and settle
    stage.style.clipPath = "";
    parts = [...stage.querySelectorAll("[data-foot-part]")].map((el) => {
      el.style.opacity = "";
      el.style.transform = "";
      const y = el.getBoundingClientRect().top - r.top;
      return { el, at: 0.12 + 0.42 * (1 - Math.min(1, Math.max(0, y / geo.H))) };
    });

    geo.run = Math.round(geo.vh * RUN);
    // The run's height, on the root, not on a page's spacer: it is the
    // footer's and the screen's alone, so it is known before a page
    // arrives, and an incoming page's spacer is laid out at its height
    // from the start. Set on a page's own spacer as it bound, it grew the
    // page after the page had been measured, under its entrance, and
    // every trigger on it was measured late (the Book a Call float's,
    // 2026-12-01).
    document.documentElement.style.setProperty("--footer-dock-h", `${geo.run + geo.over}px`);
  }

  // The footer uncovered as far as the page has gone: the footer moved
  // down to the page's edge (which clips it there), its frame moved back
  // up by as much, so the ground and the modules stand still; past the
  // run, the modules go up with the scroll.
  function uncover(d) {
    const edge = Math.min(geo.vh, Math.max(0, geo.vh - d));
    const hidden = edge >= geo.vh;
    footer.classList.toggle("is--moving", edge > 0 && !hidden);
    write(footer, "transform", hidden ? "translate3d(0, 100%, 0)" : edge ? `translate3d(0, ${edge.toFixed(2)}px, 0)` : "");
    write(frame, "transform", !hidden && edge ? `translate3d(0, ${(-edge).toFixed(2)}px, 0)` : "");
    paintStage();
  }

  // The panel where the drawer has it: slid up under the bar by what is
  // still in (and, past the run, up with the scroll), and cut at the
  // bar's foot (the clip, in the panel's own frame, moves with it), so it
  // comes out of the bar's foot and nowhere else; shut, it is cut to
  // nothing, which takes its hit area with it. Each part fades and
  // settles in as it has come out.
  function paintStage() {
    const v = drawer.v;
    const hide = (1 - v) * geo.H;
    const lift = hide + past;
    write(stage, "transform", lift ? `translate3d(0, ${(-lift).toFixed(2)}px, 0)` : "");
    write(stage, "clipPath", v >= 1 ? "none" : `inset(${Math.min(geo.H + 400, hide + (v <= 0 ? 400 : 0)).toFixed(1)}px 0px 0px 0px)`);
    if (motion.reduced) return;
    parts.forEach(({ el, at }) => {
      const t = clamp01((v - at) / 0.4);
      const k = 1 - (1 - t) * (1 - t) * (1 - t);
      write(el, "opacity", k >= 1 ? "" : k.toFixed(3));
      write(el, "transform", k >= 1 ? "" : `translate3d(0, ${(-8 * (1 - k)).toFixed(2)}px, 0)`);
    });
  }

  // the drawer out or in, in its own time (at once with reduced motion)
  function openDrawer(on, now = false) {
    if (on === opened && !now) return;
    opened = on;
    drawerTween?.kill();
    drawerTween = null;
    if (now || motion.reduced) {
      drawer.v = on ? 1 : 0;
      paintStage();
      return;
    }
    stage.style.willChange = "transform, clip-path";
    drawerTween = gsap.to(drawer, {
      v: on ? 1 : 0,
      duration: on ? OPEN.in : OPEN.out,
      ease: on ? "power3.out" : "power2.in",
      onUpdate: paintStage,
      onComplete: () => (stage.style.willChange = ""),
    });
  }

  // the bar at draw (sides) and fold, where it always is; past the run
  // lifted with the modules
  function paintBar(draw, fold) {
    const { rest, to } = geo;
    write(nav, "top", `${(rest.top - past).toFixed(2)}px`);
    write(nav, "left", `${lerp(rest.side, to.left, draw).toFixed(2)}px`);
    write(nav, "right", `${lerp(rest.side, to.right, draw).toFixed(2)}px`);
    // the blocks inside measured as they were, then from the modules' edges
    write(bar, "--grid-margin", `${lerp(rest.inner, Math.min(rest.inner, 16), draw).toFixed(2)}px`);
    write(bar, "--nav-bar-radius", `${lerp(rest.r, 1, draw).toFixed(2)}px`);
    write(bar, "--nav-fold", fold.toFixed(3));
    // folded past seeing, its middle items are hidden outright (footer.css,
    // .is--folded): faded to nothing, they still took the pointer and the
    // keyboard, so the dark bar's empty middle at a page's end led to AEC
    // Tech Partners, and a pointer crossing it opened the Services and
    // Resources dropdowns over the footer (2026-12-01)
    const folded = fold >= FOLDED;
    if (folded !== isFolded) bar.classList.toggle("is--folded", (isFolded = folded));
  }

  function paint() {
    const p = state.p;
    if (p <= 0.0005) {
      if (opened) openDrawer(false, true);
      if (docked) {
        docked = false;
        setNavDocked(false);
        releaseBar();
      }
      return;
    }
    if (!docked) {
      docked = true;
      setNavDocked(true);
    }
    if (motion.reduced) {
      const on = p >= 0.5 ? 1 : 0;
      paintBar(on, on);
    } else {
      paintBar(seg(p, ...AT.draw, ease.draw), seg(p, ...AT.fold, ease.fade));
    }
    // the bar drawn in: the panel comes out of it; back up: in again
    if (!opened && p >= OPEN.at) openDrawer(true);
    else if (opened && p < OPEN.close) openDrawer(false);
  }

  // the scroll into the run: the footer uncovered with it, one for one;
  // the bar's progress eased after it
  function follow(d, immediate = false) {
    const target = geo.run ? clamp01(d / geo.run) : 0;
    const nextPast = Math.min(geo.over, Math.max(0, d - geo.run));
    const moved = nextPast !== past;
    past = nextPast;
    uncover(d);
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
    uncover(0);
    spacer = container?.querySelector("[data-footer-dock]") || null;
    footer.classList.toggle("is--live", !!spacer);
    if (!spacer) return;
    measure();
    uncover(0);
    trigger = ScrollTrigger.create({
      trigger: spacer,
      start: "top bottom",
      end: "bottom bottom",
      // after everything above it has been measured
      refreshPriority: -1,
      onUpdate: (self) => follow(self.scroll() - self.start),
      onRefresh: (self) => follow(self.scroll() - self.start, true),
    });
    follow(trigger.scroll() - trigger.start, true);
  }

  // Sized before the triggers are measured: the bar's own values are
  // taken back first, so the nav measures itself clean (nav.js), and the
  // run is set to the screen and the footer's height.
  ScrollTrigger.addEventListener("refreshInit", () => {
    if (spacer) measure();
  });
  // sized once now, before the first page binds
  measure();
  releaseBar();
  window.addEventListener("resize", () => !spacer && measure(), { passive: true });

  // Keyboard: focus coming into a covered footer takes the page to its
  // end, where the footer is uncovered (and, on a footer taller than the
  // screen, far enough on to show what has the focus).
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
