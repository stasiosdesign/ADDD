// -----------------------------------------
// ADDD — the footer dock: the nav bar unfolding into the footer
// -----------------------------------------
//
// (2026-11-30, at the user's word; the third pass, after the reference of
// TTM's open menu.) The footer (Footer.astro) is the nav bar opened out.
// Each page ends in a stretch of scroll of its own (FooterDock.astro, the
// "run"); over it
//
//   1. the screen goes black round the bar, and the bar takes its light
//      state (setNavDocked);
//   2. the bar draws in towards the middle, to the panel's width, without
//      moving up or down, its middle items (the feature block, the toggles
//      and links) folding away into it (--nav-fold, footer.css), so only
//      the logo and Contact are left at its ends;
//   3. the panel opens down out of the bar's foot, tucked under it at
//      first and eased down off it as it opens, so the small gap between
//      the two opens with it;
//   4. what the folded items held comes out, part by part, in reading
//      order, each coming down into its place;
//   5. the strip under the panel, with the legal pages, opens last.
//
// Every step is a pure function of one number, the run's progress, which
// eases after the scroll (SCRUB), so a turn of the scroll part-way runs it
// back from exactly where it is, and nothing is left to a timer. Past the
// run, a card taller than the screen (a phone's) is read by the scroll:
// the card and the bar on it go up together, one for one.
//
// With reduced motion nothing travels: the black and the card fade in,
// and the bar is set in its place on the card at once, under the fade.
//
// Performance: the ground and the parts move by opacity and transform
// alone, the card and the strip unfold by clip-path (small boxes), each
// value written only when it changes; the bar's box is the small fixed
// box the nav's own morph already moves. Nothing is read from the layout
// while the page scrolls: every size is measured on ScrollTrigger's
// refresh.

import "./gsap-setup.js";
import { motion } from "./page.js";
import { glideTo } from "./scroll.js";
import { setNavDocked } from "./nav.js";
import { mountDotGrid } from "./dot-field.js";
import { initTextScramble } from "./text-scramble.js";

// the run, as a share of the screen's height
const RUN = { wide: 0.95, narrow: 0.85 };
// how long the progress takes to catch the scroll (s)
const SCRUB = 0.55;
// where each step falls in the run (0–1)
const AT = {
  ground: [0, 0.3],
  fold: [0, 0.22],
  draw: [0, 0.38], // the bar's sides drawing in
  card: [0.26, 0.62], // the panel opening down out of the bar
  gap: [0.3, 0.56], // the panel easing down off the bar, the gap opening
  parts: 0.34, // the first part's start
  part: 0.16, // a part's own way out
  strip: [0.6, 0.78],
  end: 0.95, // everything in place by here
};
// the gap between the bar and the panel (px)
const GAP = 8;
// the margin a card taller than the screen keeps at its top and foot (px)
const EDGE = 12;
// how far a part comes down out of the bar's line (px)
const EMERGE = 10;

// the bar drawing in: a soft start and a long, even settle
CustomEase.create("dockDraw", "0.5, 0, 0.15, 1");
// the panel opening: quick out of the bar, settling slowly
CustomEase.create("dockOpen", "0.3, 0.1, 0.1, 1");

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
  const card = footer.querySelector("[data-footer-card]");
  const strip = footer.querySelector("[data-footer-strip]");
  const cardParts = [...card.querySelectorAll("[data-foot-part]")];
  const stripParts = [...strip.querySelectorAll("[data-foot-part]")];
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
  const geo = { vw: 0, vh: 0, run: 0, over: 0, rest: { top: 0, side: 0, h: 0, r: 0, inner: 0 }, to: { top: 0, left: 0, right: 0 }, cardH: 0, stripH: 0, partGap: 0 };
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

  // Everything closed: the black gone, the card and the strip folded to
  // nothing (which takes their hit areas with them), the parts in the bar.
  function closeAll() {
    write(ground, "opacity", "0");
    write(card, "clipPath", "inset(0px 0px 100% 0px)");
    write(strip, "clipPath", "inset(0px 0px 100% 0px)");
    [...cardParts, ...stripParts].forEach((el) => {
      write(el, "opacity", "0");
      write(el, "transform", `translate3d(0, ${-EMERGE}px, 0)`);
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

    // the panel where it stands: under the bar, the gap apart; taller than
    // the screen, the rest read by the scroll
    stage.style.transform = "";
    card.style.clipPath = strip.style.clipPath = "none";
    const total = stage.offsetHeight;
    const top = Math.round(geo.rest.top + geo.rest.h + GAP);
    footer.style.setProperty("--fc-top", `${top}px`);
    const r = stage.getBoundingClientRect();
    geo.to = { top, left: r.left, right: geo.vw - r.right };
    geo.cardH = card.offsetHeight;
    geo.stripH = strip.offsetHeight;
    geo.over = Math.max(0, Math.ceil(top + total + EDGE - geo.vh));
    geo.partGap = (AT.end - AT.part - AT.parts) / Math.max(1, cardParts.length + stripParts.length - 1);

    geo.run = Math.round(geo.vh * (wide ? RUN.wide : RUN.narrow));
    if (spacer) spacer.style.setProperty("--footer-dock-h", `${geo.run + geo.over}px`);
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

    write(ground, "opacity", seg(p, ...AT.ground, ease.fade).toFixed(3));
    paintBar(seg(p, ...AT.draw, ease.draw), seg(p, ...AT.fold, ease.fade));

    // the panel out of the bar's foot, tucked under it at first and eased
    // down off it as it opens, so the gap opens with it; the strip after
    const open = seg(p, ...AT.card, ease.open);
    const gap = seg(p, ...AT.gap, ease.draw);
    const lift = GAP * (1 - gap) + past;
    write(stage, "transform", lift ? `translate3d(0, ${(-lift).toFixed(2)}px, 0)` : "");
    const { cardH, stripH } = geo;
    write(card, "clipPath", open <= 0 ? "inset(0px 0px 100% 0px)" : open >= 1 ? "none" : `inset(0px 0px ${(cardH * (1 - open)).toFixed(1)}px 0px)`);
    const s = seg(p, ...AT.strip, ease.open);
    write(strip, "clipPath", s >= 1 ? "none" : `inset(0px 0px ${(stripH * (1 - s)).toFixed(1)}px 0px)`);

    // the parts, one after another, down out of the bar's line
    [...cardParts, ...stripParts].forEach((el, i) => {
      const a = AT.parts + i * geo.partGap;
      const t = seg(p, a, a + AT.part, ease.part);
      write(el, "opacity", t >= 1 ? "" : t.toFixed(3));
      write(el, "transform", t >= 1 ? "" : `translate3d(0, ${(-EMERGE * (1 - t)).toFixed(2)}px, 0)`);
    });
  }

  // reduced motion: the black and the card faded in; the bar set on the
  // card at once, while the black is coming up over the page
  function paintReduced(p) {
    const g = seg(p, 0.05, 0.3, ease.fade);
    const c = seg(p, 0.3, 0.55, ease.fade);
    write(ground, "opacity", g.toFixed(3));
    const on = p >= 0.18 ? 1 : 0;
    paintBar(on, on);
    write(card, "clipPath", c > 0 ? "none" : "inset(0px 0px 100% 0px)");
    write(strip, "clipPath", c > 0 ? "none" : "inset(0px 0px 100% 0px)");
    write(card, "opacity", c >= 1 ? "" : c.toFixed(3));
    write(strip, "opacity", c >= 1 ? "" : c.toFixed(3));
    [...cardParts, ...stripParts].forEach((el) => {
      write(el, "opacity", "");
      write(el, "transform", "");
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
    easing = gsap.to(state, { p: target, duration: SCRUB, ease: "power3.out", onUpdate: paint });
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
