// -----------------------------------------
// ADDD — the legal pages' contents (LegalPage.astro, legal.css), 2026-11-30
// -----------------------------------------
//
// The contents follow the reading: the section whose top has passed a line
// two fifths of the way down the window is the one being read. Its link is
// in ink (is--active, aria-current), the red mark on the rail glides to it,
// and on a phone the contents' bar names it. One ScrollTrigger per section
// (ScrollTrigger follows Lenis: scroll.js), which calls back only when a
// section crosses the line, so nothing is read or written per frame; the
// mark is measured when the section changes and again on a refresh.
//
// A link glides to its section (scroll.js, anchorY, clear of the nav and of
// the phone's bar: --anchor-room). On a phone the bar opens the list over
// the text, and a link, a click elsewhere or Escape closes it again (the
// focus back on the bar after Escape).

import { registerPageCleanup } from "./page.js";

export function initLegalContents(container) {
  container.querySelectorAll("[data-legal]").forEach((root) => {
    if (root.legalBound) return;
    const { ScrollTrigger } = window;
    const nav = root.querySelector("[data-legal-contents]");
    const toggle = root.querySelector("[data-legal-toggle]");
    const rail = root.querySelector(".legal__toc-rail");
    const marker = root.querySelector("[data-legal-marker]");
    const links = [...root.querySelectorAll("[data-legal-link]")];
    const sections = [...root.querySelectorAll("[data-legal-section]")];
    const currentN = root.querySelector("[data-legal-current-n]");
    const current = root.querySelector("[data-legal-current]");
    if (!nav || !links.length || links.length !== sections.length || !ScrollTrigger) return;
    root.legalBound = true;

    let active = -1;

    // the mark on the rail, the link's own height, level with it
    function place() {
      const link = links[active];
      if (!link || !marker) return;
      const top = link.offsetTop - (rail?.offsetTop ?? 0);
      marker.style.setProperty("--y", `${top}px`);
      marker.style.setProperty("--h", `${link.offsetHeight}px`);
    }

    function setActive(i) {
      if (i < 0 || i >= links.length || i === active) return;
      const was = links[active];
      if (was) {
        was.classList.remove("is--active");
        was.removeAttribute("aria-current");
      }
      active = i;
      const link = links[i];
      link.classList.add("is--active");
      link.setAttribute("aria-current", "location");
      if (current) current.textContent = link.querySelector(".legal__toc-text")?.textContent ?? "";
      if (currentN) currentN.textContent = link.querySelector(".legal__toc-n")?.textContent ?? "";
      place();
    }

    const LINE = "top 40%";
    const triggers = sections.map((section, i) =>
      ScrollTrigger.create({
        trigger: section,
        start: LINE,
        end: "bottom 40%",
        onToggle: (self) => {
          if (self.isActive) setActive(i);
        },
        // back above the first section: the first is still the one shown
        onLeaveBack: i === 0 ? () => setActive(0) : undefined,
      }),
    );
    // where the page stands, from the triggers' own measured starts (no
    // layout read): the last section whose top has passed the line
    const fromPosition = () => {
      const y = window.scrollY;
      let i = 0;
      sections.forEach((_, n) => {
        if (triggers[n].start <= y) i = n;
      });
      setActive(i);
    };
    // the page's foot reached before the last section's top reaches the
    // line (a short last section): the last is the one being read
    triggers.push(
      ScrollTrigger.create({
        trigger: root,
        start: "bottom bottom",
        onEnter: () => setActive(sections.length - 1),
        onLeaveBack: fromPosition,
      }),
    );
    fromPosition();
    ScrollTrigger.addEventListener("refresh", place);
    // on a phone the bar is stuck under the nav from where its top meets its
    // sticky place to the foot of the text: marked, so a ground fills the
    // strip over it and its sides (legal.css) and nothing shows through
    triggers.push(
      ScrollTrigger.create({
        trigger: nav,
        start: () => `top ${(parseFloat(getComputedStyle(nav).top) || 0) + 1}px`,
        endTrigger: root,
        end: "bottom top",
        toggleClass: { targets: nav, className: "is--stuck" },
      }),
    );

    // the phone's bar: the list opened over the text, and closed again
    const isOpen = () => nav.classList.contains("is--open");
    function open(yes) {
      nav.classList.toggle("is--open", yes);
      toggle?.setAttribute("aria-expanded", String(yes));
      if (yes) place();
    }
    const onToggle = () => open(!isOpen());
    toggle?.addEventListener("click", onToggle);
    // on the document, as scroll.js handles the links there and stops them
    // going further: a contents link marks its section at once and closes
    // the list; a click anywhere else closes it
    const onClick = (event) => {
      const link = event.target.closest?.("[data-legal-link]");
      if (link && root.contains(link)) {
        setActive(links.indexOf(link));
        if (isOpen()) open(false);
        return;
      }
      if (isOpen() && !nav.contains(event.target)) open(false);
    };
    const onKey = (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      open(false);
      toggle?.focus();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);

    registerPageCleanup(() => {
      triggers.forEach((t) => t.kill());
      ScrollTrigger.removeEventListener("refresh", place);
      toggle?.removeEventListener("click", onToggle);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
      root.legalBound = false;
    });
  });
}
