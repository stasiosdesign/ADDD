// -----------------------------------------
// ADDD — How it Works on the Advisory page: the drawings come in
// -----------------------------------------
//
// (2026-11-30, after the user's second reference.) A [data-adv-bento]: four
// cards ([data-bento-cell]), each with a schematic drawing drawn in the page's
// own markup (advisory.astro, advisory.css). Each card is armed (data-armed:
// its drawing's lit parts held back) and shown (is--shown) the first time it
// is well in view, when its parts come in one after another by CSS
// transitions of transform and opacity. After that nothing moves: no loop,
// no scroll work. With less motion, or without the script, the drawings
// stand as drawn. Undone with the page (registerPageCleanup).

import { motion, registerPageCleanup } from "./page.js";

export function initAdvisoryBento(container) {
  if (motion.reduced || !("IntersectionObserver" in window)) return;
  container.querySelectorAll("[data-adv-bento]").forEach((root) => {
    if (root.advBentoBound) return;
    root.advBentoBound = true;
    const cells = [...root.querySelectorAll("[data-bento-cell]")];

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is--shown");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.35 });

    cells.forEach((cell) => {
      cell.setAttribute("data-armed", "");
      observer.observe(cell);
    });

    registerPageCleanup(() => {
      observer.disconnect();
      cells.forEach((cell) => {
        cell.removeAttribute("data-armed");
        cell.classList.remove("is--shown");
      });
      root.advBentoBound = false;
    });
  });
}
