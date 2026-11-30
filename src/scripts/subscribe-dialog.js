// -----------------------------------------
// ADDD — the newsletter's sign-up dialog (SubscribeDialog.astro), 2026-11-30
// -----------------------------------------
//
// Any [data-subscribe-open] opens it, on any page: one listener on the
// document, so a button on a page that arrives later through Barba needs
// nothing set up. It opens as the booking dialog does (booking.js): a native
// modal dialog over the soft scrim, the card rising a little into place as
// the scrim fades in, the page's scroll stopped while it is open and started
// again after, where it was. The email field takes the focus; the button
// that opened it has it back after. It closes on its button, the scrim or
// Escape, and at once on a link inside it (the privacy notice), which takes
// the reader to another page. The form in it is the site's own
// (signup-forms.js): its answer stays in the dialog, so a reader sees what
// happened before closing it.

import { lenis } from "./scroll.js";
import { motion } from "./page.js";

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

export function initSubscribeDialog() {
  const dialog = document.querySelector("[data-subscribe-dialog]");
  if (!dialog || dialog.subscribe) return;
  const scrim = dialog.querySelector(".subscribe__scrim");
  const card = dialog.querySelector(".subscribe__card");
  let open = false;
  let running = [];
  let scrollY = 0;
  let opener = null;

  const stop = () => {
    running.forEach((a) => a.cancel());
    running = [];
  };

  function settle({ restore = true } = {}) {
    lenis.start();
    if (restore && Math.abs(window.scrollY - scrollY) > 1) lenis.scrollTo(scrollY, { immediate: true, force: true });
    if (restore && opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }

  function show(from) {
    if (open) return;
    open = true;
    opener = from ?? document.activeElement;
    stop();
    scrollY = window.scrollY;
    lenis.stop();
    dialog.showModal();
    dialog.querySelector('input[type="email"]')?.focus({ preventScroll: true });
    if (motion.reduced) return;
    running = [
      scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" }),
      card.animate(
        [
          { opacity: 0, transform: "translate3d(0, 1rem, 0) scale(0.98)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: EASE },
      ),
    ];
  }

  async function hide() {
    if (!open) return;
    open = false;
    stop();
    if (!motion.reduced) {
      const anims = [
        scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-in", fill: "forwards" }),
        card.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "translate3d(0, 0.5rem, 0) scale(0.985)" },
          ],
          { duration: 220, easing: "ease-in", fill: "forwards" },
        ),
      ];
      running = anims;
      try {
        await Promise.all(anims.map((a) => a.finished));
      } catch {
        return; // opened again part-way
      }
      if (open) return;
    }
    dialog.close();
    stop();
    settle();
  }

  // at once, for a link that leaves the page
  function shut() {
    if (!open) return;
    open = false;
    stop();
    dialog.close();
    settle({ restore: false });
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-subscribe-open]");
    if (!button) return;
    event.preventDefault();
    show(button);
  });
  dialog.querySelectorAll("[data-subscribe-close]").forEach((el) => el.addEventListener("click", hide));
  dialog.addEventListener("click", (event) => {
    if (event.target.closest?.("a[href]")) shut();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    hide();
  });
  // closed by the browser without asking (a second Escape can do that)
  dialog.addEventListener("close", () => {
    if (!open) return;
    open = false;
    stop();
    settle();
  });
  dialog.subscribe = { show, hide };
}
