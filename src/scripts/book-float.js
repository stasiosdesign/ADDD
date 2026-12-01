// -----------------------------------------
// ADDD — the floating Book a Call (BookCallFloat.astro)
// -----------------------------------------
//
// Shown (is--shown; styles.css fades and lifts it in, and back out) from
// when the page's first section, its hero, has all but gone off the top
// of the screen until the end of the page's booking (Book a Free Call, or
// the closing CTA; an FAQ's Book a Free Call, its last item) is about to
// come up under it: one ScrollTrigger, on
// the site's one scroll pipeline (scroll.js), nothing read per frame.
//
// Over a dark section it turns over to white (data-ground="dark", which
// action-button.css reads as it reads a dark section), as the nav does:
// the page's grounds found as the nav finds them (grounds.js), the first
// time it is shown, and watched against one line across the screen at
// its middle. Found again when the window changes size.

import { registerPageCleanup } from "./page.js";
import { findGrounds, lastInDocument, observeLine } from "./grounds.js";

// shown once the hero's foot is this far down the screen or higher
const FROM = "bottom 15%";
// gone while the end is still this far under the button's top (px)
const CLEAR = 24;

export function initBookFloat(container) {
  container.querySelectorAll("[data-book-float]").forEach((root) => {
    if (root.bookFloat) return;
    const button = root.querySelector("[data-booking-open]");
    // the page's opening: the first thing in <main> that takes room,
    // whatever it is (the Blueprint's hero is held in a wrapper, so the
    // first <section> was What We Look At, four screens on, until
    // 2026-12-01)
    const hero = [...(root.parentElement?.children ?? [])].find((el) => el !== root && el.offsetHeight > 0);
    const end = container.querySelector(root.dataset.bookFloatUntil || ".faq-call, .book-call, .cta, .footer-dock");
    if (!button || !hero || !document.getElementById(button.dataset.bookingOpen)) return;

    // Where the button stands on the screen, shown: read off its own
    // stylesheet (its offset from the foot and its height), never off its
    // box. A fixed element is held to the screen only while nothing round
    // it is transformed; while a navigation's enter animation moves the
    // page, it is held to the page instead, and its box reads some
    // 10,000px down. Measured then (a refresh can fall mid-animation), the
    // end came out ahead of the start and the call never showed after a
    // navigation (2026-12-01). Its hidden state's lift is left out too.
    const place = () => {
      const height = root.offsetHeight;
      const top = window.innerHeight - (parseFloat(getComputedStyle(root).bottom) || 0) - height;
      return { top, height };
    };

    // ---- the ground under it ------------------------------------------
    let grounds = null;
    let observer = null;
    const onLine = new Set();
    const decide = () => {
      const top = lastInDocument(onLine);
      root.dataset.ground = (top && grounds.get(top)) || "light";
    };
    function watch() {
      observer?.disconnect();
      onLine.clear();
      grounds = findGrounds(container);
      // the line: one pixel tall, across the middle of the button
      const box = place();
      const y = Math.round(box.top + box.height / 2);
      observer = observeLine(y, (entries) => {
        entries.forEach((e) => (e.isIntersecting ? onLine.add(e.target) : onLine.delete(e.target)));
        decide();
      });
      grounds.forEach((_, el) => observer.observe(el));
    }

    // ---- in and out -----------------------------------------------------
    const show = (on) => {
      if (on && !grounds) watch();
      root.classList.toggle("is--shown", on);
    };
    // how far over the screen's foot the end is when the call goes: CLEAR
    // under the button's top, so it leaves as the end's edge comes up
    // under it, never once the end has risen past it (the sign was the
    // other way round until 2026-12-01, and the call stood over the
    // closing CTA's top for its own height and more)
    const clear = () => Math.round(window.innerHeight - place().top - CLEAR);
    const trigger = ScrollTrigger.create({
      trigger: hero,
      start: FROM,
      ...(end ? { endTrigger: end, end: () => `top bottom-=${clear()}` } : { end: "max" }),
      onToggle: (self) => show(self.isActive),
    });
    if (trigger.isActive) show(true);

    let resizing = 0;
    const onResize = () => {
      clearTimeout(resizing);
      resizing = setTimeout(() => grounds && watch(), 150);
    };
    window.addEventListener("resize", onResize);
    root.bookFloat = true;

    registerPageCleanup(() => {
      trigger.kill();
      observer?.disconnect();
      clearTimeout(resizing);
      window.removeEventListener("resize", onResize);
      root.bookFloat = false;
    });
  });
}
