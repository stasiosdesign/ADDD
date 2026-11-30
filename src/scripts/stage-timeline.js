// -----------------------------------------
// ADDD — the stage timeline: dragged when it runs past its frame
// -----------------------------------------
//
// StageTimeline.astro lays its stages out on one line, each stage a column
// of the track and a segment of its bar, as long as its length (--tl-unit)
// and never shorter than --tl-min (stage-timeline.css). When they need
// more room than the frame has, the track runs past it, and here it
// becomes draggable (2026-11-30; the segmented bar the same day):
//
//   - dragged with a mouse or swiped with a finger, sideways only: GSAP's
//     Draggable on the track, thrown with inertia (InertiaPlugin), coming
//     to rest on a stage's start, resisting a little past either end and
//     settling back. A vertical swipe is the page's (Draggable leaves the
//     browser touch-action: pan-y), as is the wheel; a sideways wheel or
//     trackpad swipe moves the track. With the frame focused, the arrow
//     keys step a stage at a time.
//   - a "Drag" circle follows a mouse over it (a fine pointer only), down
//     and right of the pointer, which stays as it is; it comes in and goes
//     with a little scale and fade, and gives a little while pressed.
//
// When the stages fit, nothing of that runs: no Draggable, no circle, no
// handlers that do anything. Whether they fit is measured on mount, as
// the fonts arrive, as the track or its frame change size and as the
// Visual editor redraws the timeline (live-preview.ts), never while
// dragging or scrolling: a drag or a throw writes the track's transform
// and reads nothing.

import { motion, registerPageCleanup } from "./page.js";

const FINE = "(hover: hover) and (pointer: fine)";

// the one "Drag" circle for the page, shared by its timelines
let cursor = null;

function makeCursor() {
  const el = document.createElement("div");
  el.className = "stage-timeline-cursor";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML =
    '<div class="stage-timeline-cursor__disc"><span class="stage-timeline-cursor__dot"></span>Drag<span class="stage-timeline-cursor__dot"></span></div>';
  document.body.append(el);
  const disc = el.firstElementChild;
  gsap.set(disc, { autoAlpha: 0, scale: 0.5 });
  const follow = motion.reduced ? 0 : 0.4;
  const toX = gsap.quickTo(el, "x", { duration: follow, ease: "power3" });
  const toY = gsap.quickTo(el, "y", { duration: follow, ease: "power3" });
  let shown = false;
  let owner = null;
  const scaleTo = (scale, alpha, duration) =>
    gsap.to(disc, { scale, autoAlpha: alpha, duration: motion.reduced ? 0 : duration, ease: "power3.out", overwrite: "auto" });
  return {
    el,
    get owner() {
      return owner;
    },
    move(x, y, jump = false) {
      toX(x, jump ? x : undefined);
      toY(y, jump ? y : undefined);
    },
    show(root, x, y) {
      owner = root;
      el.classList.toggle("is--dark", root.classList.contains("is--dark"));
      if (!shown) this.move(x, y, true);
      shown = true;
      scaleTo(1, 1, 0.35);
    },
    hide(root) {
      if (root && owner !== root) return;
      owner = null;
      if (!shown) return;
      shown = false;
      scaleTo(0.5, 0, 0.25);
    },
    press(on) {
      if (shown) scaleTo(on ? 0.84 : 1, 1, 0.25);
    },
    kill() {
      gsap.killTweensOf([el, disc]);
      el.remove();
    },
  };
}

export function initStageTimelines(container) {
  const fine = matchMedia(FINE);

  container.querySelectorAll("[data-stage-timeline]").forEach((root) => {
    if (root.stageTimeline) return;
    const viewport = root.querySelector("[data-tl-viewport]");
    const track = root.querySelector("[data-tl-track]");
    if (!viewport || !track) return;

    let drag = null; // the Draggable, only while the track runs past its frame
    let max = 0; // how far the track can move left (px)
    let stops = [0]; // where it comes to rest: each stage's start
    let pressed = false;
    let pointerIn = false;
    let frame = 0;

    const clamp = (x) => Math.min(0, Math.max(-max, x));
    const nearest = (x) => -stops.reduce((best, s) => (Math.abs(s + x) < Math.abs(best + x) ? s : best), stops[0]);

    // ---- measuring: does it fit, and where are its stages ----
    function measure() {
      frame = 0;
      const width = track.clientWidth;
      max = Math.max(0, Math.round(track.scrollWidth - width));
      const rows = [...track.querySelectorAll(":scope > [data-tl-row]")];
      stops = [...new Set([...rows.map((r) => Math.min(r.offsetLeft, max)), max])].sort((a, b) => a - b);
      setDraggable(max > 2);
    }
    const remeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    function setDraggable(on) {
      root.classList.toggle("is--draggable", on);
      if (on) {
        viewport.tabIndex = 0;
        viewport.setAttribute("role", "group");
        viewport.setAttribute("aria-label", "Timeline");
      } else {
        viewport.removeAttribute("tabindex");
        viewport.removeAttribute("role");
        viewport.removeAttribute("aria-label");
      }
      if (on && !drag) create();
      else if (!on && drag) {
        drag.kill();
        drag = null;
        gsap.killTweensOf(track);
        gsap.set(track, { clearProps: "transform,touchAction,cursor,userSelect" });
        root.classList.remove("is--dragging");
        cursor?.hide(root);
      } else if (on) {
        drag.applyBounds({ minX: -max, maxX: 0 });
        const x = gsap.getProperty(track, "x");
        if (x !== clamp(x)) {
          gsap.set(track, { x: clamp(x) });
          drag.update();
        }
      }
    }

    function create() {
      drag = Draggable.create(track, {
        type: "x",
        bounds: { minX: -max, maxX: 0 },
        inertia: true,
        // a little give past either end, while dragging and when thrown
        edgeResistance: 0.82,
        overshootTolerance: 0.5,
        // the throw comes to rest on a stage's start
        snap: { x: (x) => nearest(clamp(x)) },
        minDuration: 0.25,
        maxDuration: motion.reduced ? 0.3 : 1.2,
        throwResistance: 1400,
        zIndexBoost: false,
        allowContextMenu: true,
        cursor: "grab",
        activeCursor: "grabbing",
        onPress() {
          pressed = true;
          gsap.killTweensOf(track);
          cursor?.press(true);
        },
        onDragStart() {
          root.classList.add("is--dragging");
        },
        onRelease() {
          pressed = false;
          root.classList.remove("is--dragging");
          if (!cursor) return;
          if (pointerIn) cursor.press(false);
          else {
            cursor.hide(root);
            window.removeEventListener("pointermove", onMove);
          }
        },
      })[0];
    }

    // ---- a sideways wheel or trackpad swipe moves it ----
    const onWheel = (e) => {
      if (!drag) return;
      const scale = e.deltaMode === 1 ? 16 : 1;
      const dx = e.deltaX * scale;
      if (Math.abs(dx) <= Math.abs(e.deltaY * scale)) return;
      const from = gsap.getProperty(track, "x");
      const to = clamp(from - dx);
      if (to === from) return;
      e.preventDefault();
      gsap.killTweensOf(track);
      gsap.set(track, { x: to });
      drag.update();
    };

    // ---- the arrow keys step a stage at a time, the frame focused ----
    const onKey = (e) => {
      if (!drag || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      const at = -gsap.getProperty(track, "x");
      const next =
        e.key === "ArrowRight" ? stops.find((s) => s > at + 1) ?? max : [...stops].reverse().find((s) => s < at - 1) ?? 0;
      gsap.to(track, { x: -next, duration: motion.reduced ? 0 : 0.6, ease: "power3.out", overwrite: true, onUpdate: () => drag?.update() });
    };

    // ---- the "Drag" circle, a mouse over a draggable timeline ----
    const onMove = (e) => cursor?.move(e.clientX, e.clientY);
    const onEnter = (e) => {
      pointerIn = true;
      if (!drag || !fine.matches || e.pointerType !== "mouse") return;
      cursor ??= makeCursor();
      cursor.show(root, e.clientX, e.clientY);
      window.addEventListener("pointermove", onMove, { passive: true });
    };
    const onLeave = () => {
      pointerIn = false;
      if (pressed) return; // dragged out of it: it goes on release
      cursor?.hide(root);
      if (!cursor || cursor.owner === null) window.removeEventListener("pointermove", onMove);
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    viewport.addEventListener("keydown", onKey);
    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);

    // the track's frame changing size, or the Visual editor redrawing it
    // (its rows, and --tl-cols set on it)
    const ro = new ResizeObserver(remeasure);
    ro.observe(viewport);
    // (the track's own style changes with every frame of a drag: only a
    // change of its columns counts)
    let cols = track.style.getPropertyValue("--tl-cols");
    const mo = new MutationObserver((records) => {
      const now = track.style.getPropertyValue("--tl-cols");
      if (now !== cols || records.some((r) => r.target !== track || r.type === "childList")) remeasure();
      cols = now;
    });
    mo.observe(track, { childList: true, attributes: true, attributeFilter: ["style"] });
    mo.observe(root, { attributes: true, attributeFilter: ["style"] });

    measure();
    document.fonts?.ready.then(remeasure);
    root.stageTimeline = { measure, get draggable() { return drag; } };

    registerPageCleanup(() => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
      viewport.removeEventListener("wheel", onWheel);
      viewport.removeEventListener("keydown", onKey);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      drag?.kill();
      drag = null;
      gsap.killTweensOf(track);
      root.stageTimeline = null;
    });
  });

  registerPageCleanup(() => {
    cursor?.kill();
    cursor = null;
  });
}
