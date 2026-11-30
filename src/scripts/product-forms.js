/* ============================================================
   A report's sign-up form (2026-11-17): the form that sends the
   download, set inside the report page's card (reports/[slug].astro),
   as the report's own page in Sanity names it (its access):
     beehiiv  the publication's subscribe form, an iframe already in the
              page at the height the report gives it, then at the form's
              own height as it reports it (followBeehiivHeight, below;
              beehiiv's own resizing script is left out: on the site's
              page it stretched the frame to many times the form's height);
     hubspot  a HubSpot form (region, portal and form), drawn here into
              its frame by HubSpot's embed script.
   The page arrives through Barba, where a script in its markup would
   never run, so the forms are set up on every arrival: HubSpot's script
   is added again each time, so it finds the new frame. Nothing is sent
   from here: the form is the service's own.
   ============================================================ */

import { registerPageCleanup } from "./page.js";

const hubspotScript = (region, portal) =>
  `https://js${region && region !== "na1" ? `-${region}` : ""}.hsforms.net/forms/embed/${portal}.js`;

// beehiiv's form tells its page how tall it is, once the page answers that
// it is there (2026-11-30; beehiiv's embed.js does this, but first blows
// the frame up to 2000 by 5000 pixels to measure it, which stretched it on
// the site's page). Here the frame keeps the card's width and its given
// height until the form says, then takes the form's own height, within
// bounds: so it never cuts a form off (a phone's narrower form is taller),
// nor stands tall and empty. Only messages from beehiiv's forms, from a
// frame on this page, are read.
const BEEHIIV_ORIGIN = "https://subscribe-forms.beehiiv.com";
const HEIGHT = { min: 120, max: 1200 };

function followBeehiivHeight(el) {
  const frame = el.querySelector("iframe");
  if (!frame) return;
  const onMessage = (event) => {
    if (event.origin !== BEEHIIV_ORIGIN || event.source !== frame.contentWindow) return;
    const { type, payload } = event.data ?? {};
    if (type === "beehiiv:child-loaded") {
      frame.contentWindow?.postMessage({ type: "beehiiv:parent-loaded" }, BEEHIIV_ORIGIN);
    } else if (type === "beehiiv:styles" || type === "beehiiv:challenge") {
      const px = parseFloat(payload?.height);
      if (Number.isFinite(px)) frame.style.height = `${Math.round(Math.min(HEIGHT.max, Math.max(HEIGHT.min, px)))}px`;
    } else if (type === "beehiiv:challenge-resolved") {
      frame.contentWindow?.postMessage({ type: "beehiiv:resize" }, BEEHIIV_ORIGIN);
    }
  };
  window.addEventListener("message", onMessage);
  registerPageCleanup(() => window.removeEventListener("message", onMessage));
}

export function initProductForms(container) {
  container.querySelectorAll("[data-product-form]").forEach((el) => {
    if (el.dataset.productFormReady !== undefined) return;
    el.dataset.productFormReady = "";
    const kind = el.dataset.productForm;
    if (kind === "beehiiv") {
      followBeehiivHeight(el);
      return;
    }
    if (kind === "hubspot") {
      const { region = "na1", portal, form } = el.dataset;
      if (!portal || !form) return;
      const frame = document.createElement("div");
      frame.className = "hs-form-frame";
      frame.dataset.region = region;
      frame.dataset.formId = form;
      frame.dataset.portalId = portal;
      el.append(frame);
      // added again on every arrival, so HubSpot's script looks for frames
      // anew: checked 2026-11-30 on a direct load, a repeat arrival through
      // Barba and the browser's back button, the form drawn every time
      const script = document.createElement("script");
      script.src = hubspotScript(region, portal);
      el.append(script);
    }
  });
}
