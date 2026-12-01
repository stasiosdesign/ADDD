/* ============================================================
   Testimonial slider — the homepage's quotes, changed line by line
   (src/components/TestimonialSlider.astro, styles.css "testimonial
   slider")
   ------------------------------------------------------------
   After the Outsource Consultants slider, whose timings these are
   (read off its own component): every quote is mounted, stacked in
   one cell, and split into its lines, each line in a mask (SplitText,
   as the headings' line reveal splits them, the masks opened by the
   face's overhang: styles.css). A quote shows as its lines rise into
   their masks one after another, each from a line's depth below and
   from nothing, and goes as the same runs backwards, last line first.
   A change runs the one quote out and then the next in, and takes no
   other change until it has (a press meanwhile is held and played as it
   ends, 2026-12-01); the controls wrap round. Everything that
   changes with the quote changes the same way, in the same run: the
   count's number and the attribution split into masked lines that rise
   a beat behind the quote's, and the logo rising in a mask of its own
   as a line does.

   The first quote rises the first time the slider comes well up the
   screen, once the page has been uncovered, as the headings do. The
   lines are split again whenever a quote's width changes or the
   webfont arrives (autoSplit); a change caught by that is finished at
   once, every quote set where it would have ended.

   The controls: a press of either, or an arrow key while focus is on
   one. Pointed at with a mouse, or focused from the keyboard, a
   control fills with the ink from the edge its arrow points
   away from, and a white arrow slides in after it the way it points;
   left, the fill drains out of the far edge and the arrow carries on
   out. Turned round part-way, it runs back from where it is.

   On its own, once the first quote has risen, the slider moves on to the
   next every AUTOPLAY seconds, round and round, by the same change a
   press makes. It waits while it is off the screen or the tab is
   hidden, and while it is pointed at, touched or has the keyboard's
   focus, so it never moves a quote out from under a reader; a press of
   a control starts the wait again from the change it makes. Not with
   reduced motion, nor in the Studio's preview.

   With reduced motion, or in the Studio's preview (where the Visual
   editor writes into the quotes), nothing is split: a change fades
   (the count, the attribution and the logo by the stylesheet's own)
   the one quote out and the next in. With reduced motion the controls
   fill at once.
   ============================================================ */

// a quote's lines: each 0.3s, 0.04s after the last, from a little over
// half its height below (2026-11-03: it was its full height and 0.05s,
// the reference's, which read as too much travel)
const LINES = { from: 60, duration: 0.3, stagger: 0.04, ease: "power2.out" };
// a control's fill and arrow, quick and settled (it was 0.5s on power4)
const CONTROL = { duration: 0.35, ease: "power3.out" };
// the plain change's fades (s), the stylesheet's swap fade
const FADE = 0.3;
// how long each quote stands before the slider moves on by itself (s)
const AUTOPLAY = 5;

export function mountTestimonialSlider(root, { reducedMotion = false, still = false, shown = () => Promise.resolve(), start = "clamp(top 72%)" } = {}) {
  const quotes = [...root.querySelectorAll("[data-testimonial-quote]")];
  const swaps = [...root.querySelectorAll("[data-testimonial-swap]")];
  const buttons = [...root.querySelectorAll("[data-testimonial-button]")];
  const total = quotes.length;
  if (!total) return { destroy() {} };

  const plain = reducedMotion || still;
  let current = 0;
  let revealed = plain;
  let change = null;
  const runs = new Array(total).fill(null);
  const cleanups = [];

  // what changes with quote i: the count's number, the attribution and
  // the logo
  const swapsOf = (i) => swaps.filter((el) => Number(el.dataset.testimonialSwap) === i);

  // one quote showing, or not: to the eye, to the pointer and to a reader;
  // split, its swaps with it (their own fades are the plain change's)
  function show(i, on) {
    const quote = quotes[i];
    quote.classList.toggle("is--active", on);
    quote.style.visibility = on ? "visible" : "hidden";
    if (on) quote.removeAttribute("aria-hidden");
    else quote.setAttribute("aria-hidden", "true");
    if (!plain) swapsOf(i).forEach((el) => { el.style.visibility = on ? "visible" : "hidden"; });
  }
  // the count's number, the attribution and the logo for quote i
  function swap(i) {
    swaps.forEach((el) => {
      const on = Number(el.dataset.testimonialSwap) === i;
      el.classList.toggle("is--active", on);
      if (on) el.removeAttribute("aria-hidden");
      else el.setAttribute("aria-hidden", "true");
    });
  }

  // where everything stands at rest: the current quote in (once it has
  // been revealed), every other out
  function settle() {
    change?.kill();
    change = null;
    quotes.forEach((_, i) => show(i, i === current));
    if (plain) gsap.set(quotes, { clearProps: "opacity" });
    runs.forEach((run, i) => run?.progress(i === current && revealed ? 1 : 0));
    if (held !== null) {
      const next = held;
      held = null;
      goTo(next);
    }
  }

  if (!plain) {
    root.classList.add("is--split");
    // Each quote's run takes everything that changes with it, line by
    // line: the quote's lines, then, a beat behind them, the count's
    // number and the attribution's lines, and with the first of them the
    // logo, rising in its own mask as a line does. Every part is split
    // (or, the logo, masked) on its own, and the run is built again from
    // whatever lines each part has whenever any of them is split again.
    const lines = new Map();
    const parts = quotes.map((quote, i) => {
      const own = swapsOf(i);
      return {
        quote,
        side: own.flatMap((el) => (el.matches(".testimonial-slider__credit") ? [...el.children] : el.closest(".testimonial-slider__count") ? [el] : [])),
        logo: own.map((el) => el.querySelector("[data-testimonial-logo]")).find(Boolean),
      };
    });
    const build = (i) => {
      const { quote, side, logo } = parts[i];
      const from = { yPercent: LINES.from, opacity: 0 };
      const to = { yPercent: 0, opacity: 1, duration: LINES.duration, stagger: LINES.stagger, ease: LINES.ease };
      runs[i]?.kill();
      runs[i] = gsap.timeline({ paused: true }).fromTo(lines.get(quote) ?? [], from, to, 0);
      const sideLines = side.flatMap((el) => lines.get(el) ?? []);
      if (sideLines.length) runs[i].fromTo(sideLines, from, to, LINES.stagger * 2);
      if (logo) runs[i].fromTo(logo, from, { ...to, duration: LINES.duration * 1.5 }, 0);
      // a re-split mid-change finishes it
      if (change) settle();
      else runs[i].progress(i === current && revealed ? 1 : 0);
    };
    parts.forEach(({ quote, side }, i) => {
      [quote, ...side].forEach((el) => {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          // real text, read whole, rather than a label readers may pass over
          aria: "none",
          autoSplit: true,
          onSplit(self) {
            lines.set(el, self.lines);
            build(i);
          },
        });
        cleanups.push(() => split.revert());
      });
      build(i);
    });

    // the first quote rises as the slider comes well up the screen
    const reveal = ScrollTrigger.create({
      trigger: root,
      start,
      once: true,
      onEnter: () =>
        shown().then(() => {
          if (revealed) return;
          revealed = true;
          if (!change) runs[current]?.play(0);
          arm();
        }),
    });
    cleanups.push(() => reveal.kill());
  }
  quotes.forEach((_, i) => show(i, i === current));

  // The section keeps one height whichever quote shows, the longest
  // quote's, so the page below never moves (2026-11-16, at the user's
  // word: until then, from 992px, the room was eased to the quote showing
  // and the page grew and shrank with each one). From 992px the quotes'
  // room is the showing quote's height, and what it leaves of the
  // longest's is kept over the attribution (--slider-spare), so the two
  // always add up to the same and the attribution keeps one place at the
  // foot (2026-12-01: kept under it, the foot's room changed with the
  // quote, and the section's top and foot never matched).
  // Below 992px the controls sit under the quote, so nothing there moves
  // at all: the room is the longest quote's (the stylesheet's stack).
  const box = root.querySelector(".testimonial-slider__quotes");
  const wide = window.matchMedia("(min-width: 992px)");
  function fit() {
    if (!box) return;
    if (!wide.matches) {
      box.style.removeProperty("height");
      root.style.removeProperty("--slider-spare");
      return;
    }
    const heights = quotes.map((q) => q.offsetHeight);
    const h = heights[current];
    box.style.height = `${h}px`;
    root.style.setProperty("--slider-spare", `${Math.max(...heights) - h}px`);
  }
  fit();
  const resized = new ResizeObserver(() => fit());
  quotes.forEach((quote) => resized.observe(quote));
  wide.addEventListener("change", fit);
  cleanups.push(() => {
    wide.removeEventListener("change", fit);
    resized.disconnect();
    box?.style.removeProperty("height");
    root.style.removeProperty("--slider-spare");
  });

  // A press that comes while a change is still running is held and
  // played as that change ends (2026-12-01): it was dropped, so a second
  // press in quick succession, or one just after the slider had moved on
  // by itself, did nothing, and the control read as not answering. Only
  // the latest press is held; the slider still runs one change at a time.
  let held = null;
  function goTo(next, { press = false } = {}) {
    if (total < 2) return;
    if (change) {
      if (press) held = next;
      return;
    }
    next = (next + total) % total;
    if (next === current) return;
    const from = current;
    current = next;
    swap(next);
    change = gsap.timeline({ onComplete: settle });
    if (plain) {
      change
        .to(quotes[from], { opacity: 0, duration: FADE, ease: "power1.inOut" })
        .add(() => {
          show(from, false);
          show(next, true);
          fit();
        })
        .fromTo(quotes[next], { opacity: 0 }, { opacity: 1, duration: FADE, ease: "power1.inOut" });
      return;
    }
    const out = runs[from];
    const into = runs[next];
    // out: the shown quote's run backwards, last line first (none to run
    // if it never came in); then the next quote's run
    if (revealed && out && out.time() > 0) change.add(out.tweenTo(0, { ease: "none" }));
    revealed = true;
    change.add(() => {
      show(from, false);
      show(next, true);
      fit();
    });
    if (into) change.add(into.tweenFromTo(0, into.duration(), { ease: "none" }));
  }

  // On its own, every AUTOPLAY seconds from the last change (or from the
  // moment nothing holds it any more), the next quote, by the same change
  // a press makes; held while off the screen, hidden, pointed at, touched
  // or focused. Not with reduced motion or in the Studio.
  const auto = !plain && total > 1;
  const hold = { offscreen: true, hidden: document.hidden, pointer: false, focus: false };
  const tick = gsap.delayedCall(AUTOPLAY, () => {
    goTo(current + 1);
    arm();
  }).pause();
  function arm() {
    if (!auto) return;
    if (revealed && !Object.values(hold).some(Boolean)) tick.restart(true);
    else tick.pause();
  }
  if (auto) {
    const watch = ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        hold.offscreen = !self.isActive;
        arm();
      },
    });
    hold.offscreen = !watch.isActive;
    const set = (key, on) => () => {
      hold[key] = on;
      arm();
    };
    const onVisibility = () => set("hidden", document.hidden)();
    const listen = [
      ["pointerenter", (e) => e.pointerType === "mouse" && set("pointer", true)()],
      ["pointerleave", (e) => e.pointerType === "mouse" && set("pointer", false)()],
      // a touch holds it while the finger is down, and starts the wait again
      ["pointerdown", (e) => e.pointerType !== "mouse" && set("pointer", true)()],
      ["pointerup", (e) => e.pointerType !== "mouse" && set("pointer", false)()],
      ["pointercancel", (e) => e.pointerType !== "mouse" && set("pointer", false)()],
      // keyboard focus only: a click focuses its control too, and the
      // pointer already holds it while it is over the slider
      ["focusin", (e) => e.target.matches(":focus-visible") && set("focus", true)()],
      ["focusout", (e) => !root.contains(e.relatedTarget) && set("focus", false)()],
    ];
    listen.forEach(([type, fn]) => root.addEventListener(type, fn));
    document.addEventListener("visibilitychange", onVisibility);
    cleanups.push(() => {
      tick.kill();
      watch.kill();
      listen.forEach(([type, fn]) => root.removeEventListener(type, fn));
      document.removeEventListener("visibilitychange", onVisibility);
    });
  }

  // the controls: on hover or keyboard focus the ink slides up into the
  // block from its foot, the arrow turning white as it passes (the white
  // arrow over the fill, both uncovered together), and slides back down
  // as the pointer leaves
  const HIDDEN = "inset(100% 0% 0% 0%)";
  const SHOWN = "inset(0% 0% 0% 0%)";
  buttons.forEach((button) => {
    const fill = button.querySelector("[data-testimonial-fill]");
    const over = button.querySelector("[data-testimonial-over]");
    // the way the arrow steps through the quotes: the next on, the
    // previous back
    const way = button.dataset.testimonialButton === "prev" ? -1 : 1;
    const length = () => (reducedMotion ? 0 : CONTROL.duration);
    let run = null;

    const rest = () => {
      run?.kill();
      run = null;
      gsap.set([fill, over], { clipPath: HIDDEN });
    };
    const to = (clipPath) => {
      run?.kill();
      run = gsap.to([fill, over], { clipPath, duration: length(), ease: CONTROL.ease });
    };
    const light = () => to(SHOWN);
    const dim = () => to(HIDDEN);
    rest();
    const onEnter = (e) => e.pointerType === "mouse" && light();
    const onLeave = (e) => e.pointerType === "mouse" && dim();
    const onFocus = () => button.matches(":focus-visible") && light();
    const onBlur = () => dim();
    const onClick = () => {
      goTo(current + way, { press: true });
      arm();
    };
    const onKey = (e) => {
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      goTo(current + step, { press: true });
      arm();
    };
    button.addEventListener("pointerenter", onEnter);
    button.addEventListener("pointerleave", onLeave);
    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);
    button.addEventListener("click", onClick);
    button.addEventListener("keydown", onKey);
    cleanups.push(() => {
      button.removeEventListener("pointerenter", onEnter);
      button.removeEventListener("pointerleave", onLeave);
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
      button.removeEventListener("click", onClick);
      button.removeEventListener("keydown", onKey);
      run?.kill();
      gsap.set([fill, over], { clearProps: "all" });
    });
  });

  return {
    destroy() {
      held = null;
      change?.kill();
      change = null;
      runs.forEach((run) => run?.kill());
      cleanups.forEach((fn) => fn());
      gsap.set(quotes, { clearProps: "opacity,visibility" });
      swaps.forEach((el) => el.style.removeProperty("visibility"));
      gsap.set(root.querySelectorAll("[data-testimonial-logo]"), { clearProps: "transform,opacity" });
      root.classList.remove("is--split");
    },
  };
}
