/* ============================================================
   The site's enquiry forms (the Contact page's, contact.astro, and the
   Technology Blueprint's; styles: pages.css, "The enquiry form"),
   2026-11-16; made ready for a form platform 2026-12-01
   ------------------------------------------------------------
   Two things, both over plain form controls, so the form stays an
   ordinary form a handler can read (name, email, topic, message):

   - The topic: a select of the site's own design over the real one. The
     real <select name="topic"> is what the form sends, what the AEC Tech
     Partners links set (site.js, initEnquiryOffer: ?offer=) and what is
     checked; it is out of sight, and the button and list shown keep in
     step with it both ways. The pattern is the ARIA "select-only
     combobox": the button keeps the focus, the list's options are named
     to it as they are reached (aria-activedescendant). Keys: Enter, Space
     or Down opens it on the chosen option (Up on the last); Up and Down
     move, Home and End go to the ends, typing a letter goes to the next
     option starting with it; Enter or Space chooses, Tab chooses and goes
     on, Escape closes without choosing. A pointer: the option under it is
     the one reached; a click chooses; a press outside closes it. It opens
     with a short fade and drop (CSS), and closes the same way back.

   - The checks and the answer: nothing is sent until every required
     field is filled in (an email that looks like one, a topic chosen, a
     required tick box ticked: read from the form's own markup, so any
     form on the site can use this); each field that is not says so under
     it, and the first is focused. After a first try, each field is
     checked again as it changes. The form is posted as JSON to its action
     (/api/enquiry, api/enquiry.js, 2026-12-01), which checks it again and
     hands it to the form platform once one is set (FORMS_ENDPOINT). The
     form says exactly what the answer was: sent; not connected yet
     (nothing sent, and the email address to write to); fields the server
     refused, marked as the page's own checks mark them; unconfirmed (it
     may have arrived, so never "failed"); or failed. While it is sending
     the button is disabled and the form is aria-busy.
   ============================================================ */
import { registerPageCleanup } from "./page.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// how long the list takes to go (pages.css: .cf-select__list's transition)
const CLOSE_MS = 180;

function mountSelect(root, native, signal) {
  const button = root.querySelector('[role="combobox"]');
  const list = root.querySelector('[role="listbox"]');
  const options = [...list.querySelectorAll('[role="option"]')];
  const value = root.querySelector("[data-select-value]");
  const placeholder = value.textContent;
  let open = false;
  let active = -1;
  let hideTimer = 0;
  let typed = "";
  let typedTimer = 0;

  const chosen = () => options.findIndex((o) => o.dataset.value === native.value);
  // the shown select, as the real one now stands
  function sync() {
    const i = chosen();
    options.forEach((o, k) => o.setAttribute("aria-selected", String(k === i)));
    value.textContent = i >= 0 ? options[i].dataset.value : placeholder;
    value.classList.toggle("is--placeholder", i < 0);
  }
  function reach(i, scroll = true) {
    active = Math.max(0, Math.min(options.length - 1, i));
    options.forEach((o, k) => o.classList.toggle("is--active", k === active));
    button.setAttribute("aria-activedescendant", options[active].id);
    if (scroll) options[active].scrollIntoView({ block: "nearest" });
  }
  function show(at) {
    if (open) return;
    open = true;
    clearTimeout(hideTimer);
    list.hidden = false;
    button.setAttribute("aria-expanded", "true");
    // in the next frame, so its fade runs from nothing
    requestAnimationFrame(() => open && root.setAttribute("data-open", ""));
    reach(at ?? (chosen() >= 0 ? chosen() : 0));
  }
  function hide() {
    if (!open) return;
    open = false;
    root.removeAttribute("data-open");
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-activedescendant");
    options.forEach((o) => o.classList.remove("is--active"));
    hideTimer = setTimeout(() => (list.hidden = true), CLOSE_MS);
  }
  function choose(i) {
    const o = options[i];
    if (!o) return;
    native.value = o.dataset.value;
    native.dispatchEvent(new Event("change", { bubbles: true }));
    hide();
    button.focus();
  }
  // a letter typed: the next option starting with what has been typed
  function typeTo(ch) {
    clearTimeout(typedTimer);
    typed += ch.toLowerCase();
    typedTimer = setTimeout(() => (typed = ""), 600);
    const from = open ? active : chosen();
    const order = options.map((_, k) => (from + 1 + k) % options.length);
    const hit = order.find((k) => options[k].dataset.value.toLowerCase().startsWith(typed)) ?? order.find((k) => options[k].dataset.value.toLowerCase().startsWith(typed[0]));
    if (hit == null) return;
    if (open) reach(hit);
    else {
      native.value = options[hit].dataset.value;
      native.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  button.addEventListener("click", () => (open ? hide() : show()), { signal });
  button.addEventListener("keydown", (e) => {
    const { key } = e;
    if (key === "Tab") {
      if (open) choose(active);
      return;
    }
    if (!open) {
      if (["ArrowDown", "Enter", " "].includes(key)) {
        e.preventDefault();
        show();
      } else if (key === "ArrowUp") {
        e.preventDefault();
        show(chosen() >= 0 ? chosen() : options.length - 1);
      } else if (key === "Home" || key === "End") {
        e.preventDefault();
        show(key === "Home" ? 0 : options.length - 1);
      } else if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeTo(key);
      return;
    }
    if (key === "ArrowDown") reach(active + 1);
    else if (key === "ArrowUp") e.altKey ? choose(active) : reach(active - 1);
    else if (key === "Home") reach(0);
    else if (key === "End") reach(options.length - 1);
    else if (key === "PageDown") reach(active + 5);
    else if (key === "PageUp") reach(active - 5);
    else if (key === "Enter" || key === " ") choose(active);
    else if (key === "Escape") hide();
    else if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      typeTo(key);
      return;
    } else return;
    e.preventDefault();
  }, { signal });
  options.forEach((o, i) => {
    o.addEventListener("pointermove", () => active !== i && reach(i, false), { signal });
    // pressed: kept from taking the focus off the button
    o.addEventListener("pointerdown", (e) => e.preventDefault(), { signal });
    o.addEventListener("click", () => choose(i), { signal });
  });
  document.addEventListener("pointerdown", (e) => {
    if (open && !root.contains(e.target)) hide();
  }, { signal });
  button.addEventListener("blur", () => setTimeout(() => {
    if (open && !root.contains(document.activeElement)) hide();
  }, 0), { signal });
  native.addEventListener("change", sync, { signal });
  sync();
  return { sync, focus: () => button.focus(), button };
}

export function initEnquiryForm(container) {
  container.querySelectorAll("[data-enquiry-form]").forEach((form) => {
    const live = new AbortController();
    const { signal } = live;
    const native = form.querySelector('select[name="topic"]');
    const selectRoot = form.querySelector("[data-enquiry-select]");
    const select = native && selectRoot ? mountSelect(selectRoot, native, signal) : null;
    const status = form.querySelector("[data-form-status]");
    const submit = form.querySelector('[type="submit"]');
    // Every field the form must have, read from the form itself
    // (2026-12-01): each required control, checked by its own kind
    const fields = Object.fromEntries(
      [...form.elements].filter((el) => el.name && el.required && el.name !== "website").map((el) => [el.name, el]),
    );
    const rule = (el) =>
      el.type === "checkbox" ? el.checked : el.type === "email" ? EMAIL.test(el.value.trim()) : el.value.trim().length > 0;
    // where a field's state is shown: the select's own button, or the field
    const shownOf = (el) => (el === native ? select?.button : el);
    let tried = false;

    // a field's state shown (by the page's check, or by the server's): its
    // error shown or hidden, its state said
    function mark(el, ok) {
      const shown = shownOf(el);
      const error = form.querySelector(`[data-error-for="${el.id}"]`);
      shown?.setAttribute("aria-invalid", String(!ok));
      shown?.closest(".cf-field, .field")?.classList.toggle("is--invalid", !ok);
      if (error) error.hidden = ok;
      return ok;
    }
    const check = (name) => mark(fields[name], rule(fields[name]));
    // the form's messages: the Contact page document's (form.*, passed on
    // each form as data-messages), each falling back to its words here; {n}
    // is a number, {email} the address to write to
    let messages = {};
    try {
      messages = JSON.parse(form.dataset.messages || "{}");
    } catch {
      messages = {};
    }
    const word = (key, fallback, values = {}) =>
      (messages[key] || fallback).replace(/[{]([a-zA-Z]+)[}]/g, (all, name) => (name in values ? String(values[name]) : all));
    const attention = (n) => (n === 1 ? word("oneError", "One field needs your attention.") : word("manyErrors", "{n} fields need your attention.", { n }));
    function say(text, tone = "") {
      if (!status) return;
      status.textContent = text;
      status.dataset.tone = tone;
    }

    // after a first try: the count said beside the button kept true as
    // fields are put right (and gone once none is left)
    function recount() {
      if (status?.dataset.tone !== "error") return;
      const left = Object.values(fields).filter((el) => !rule(el)).length;
      if (!left) say("");
      else say(attention(left), "error");
    }
    Object.entries(fields).forEach(([name, el]) => {
      const again = () => {
        if (!tried) return;
        check(name);
        recount();
      };
      el.addEventListener(el === native || el.type === "checkbox" ? "change" : "input", again, { signal });
      el.addEventListener("blur", again, { signal });
    });

    let busy = false;
    function setBusy(on) {
      busy = on;
      if (on) form.setAttribute("aria-busy", "true");
      else form.removeAttribute("aria-busy");
      form.classList.toggle("is--sending", on);
      if (submit) submit.disabled = on;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy) return;
      tried = true;
      const bad = Object.keys(fields).filter((name) => !check(name));
      if (bad.length) {
        say(attention(bad.length), "error");
        shownOf(fields[bad[0]])?.focus();
        return;
      }
      const action = form.getAttribute("action");
      const email = form.dataset.email || document.querySelector('.page--contact a[href^="mailto:"]')?.textContent?.trim() || "allister@addd.io";
      const notConnected = () => say(word("notConnected", "Thank you. The form isn’t connected yet, so nothing has been sent: please email {email} and we’ll reply.", { email }), "note");

      // Until a form platform is connected (src/forms.ts, 2026-12-01): the
      // visitor's own email app, addressed to ADDD, the subject and the
      // message written out from the form. The page can't know whether the
      // app opened or the email was sent, so it says only what it did, and
      // keeps what was typed in case no app opened.
      if (form.dataset.delivery === "email") {
        const value = (name) => form.elements.namedItem(name)?.value?.trim() ?? "";
        const topic = value("topic");
        const subject = [form.dataset.subject || "Website enquiry", topic].filter(Boolean).join(": ");
        // a mail link is kept short enough for every email app to take whole
        const message = value("message").slice(0, 1500);
        const lines = [message, "", "—", `Name: ${value("name")}`, `Email: ${value("email")}`];
        if (topic) lines.push(`About: ${topic}`);
        lines.push(`Sent from: ${location.origin}${location.pathname}`);
        const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        window.location.href = href;
        say(word("emailOpened", "Your email app should now open with your enquiry written out: press send there to reach us. Nothing is sent from this page. If no email app opens, write to {email}.", { email }), "note");
        return;
      }
      if (!action) return notConnected();

      // The submission: every named control (a tick box as true or false),
      // which form it is and the page it was sent from
      const body = { form: form.dataset.form || "", page: location.pathname };
      for (const el of form.elements) {
        if (!el.name || el.disabled || el.type === "submit" || el.type === "button") continue;
        body[el.name] = el.type === "checkbox" ? el.checked : el.value;
      }
      setBusy(true);
      say(word("sending", "Sending…"));
      let answer = null;
      let missing = false;
      try {
        // given up on after 25s: an answer that never came may still have
        // gone through, so it is never said to have failed
        const res = await fetch(action, {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(25_000),
        });
        missing = res.status === 404;
        answer = await res.json().catch(() => null);
        if (!answer || typeof answer.code !== "string") answer = { ok: false, code: res.status >= 500 ? "unconfirmed" : "failed" };
      } catch (error) {
        answer = { ok: false, code: error?.name === "TimeoutError" ? "unconfirmed" : navigator.onLine === false ? "offline" : "failed" };
      }
      setBusy(false);

      const code = answer.code;
      if (answer.ok && code === "sent") {
        form.reset();
        select?.sync();
        tried = false;
        Object.values(fields).forEach((el) => mark(el, true));
        say(word("sent", "Thank you. Your enquiry has been sent, and we’ll be in touch soon."), "done");
      } else if (code === "not-connected" || missing) {
        // no form platform behind the address yet (or, on a local copy, no
        // function at all): said plainly, nothing pretended
        notConnected();
      } else if (code === "invalid" && Array.isArray(answer.fields)) {
        // the server's own check: the fields it refused, marked as the
        // page's check marks them
        const named = answer.fields.map((name) => fields[name] || form.elements.namedItem(name)).filter((el) => el?.id);
        named.forEach((el) => mark(el, false));
        say(attention(Math.max(1, named.length)), "error");
        if (named[0]) shownOf(named[0])?.focus();
      } else if (code === "unconfirmed") {
        say(word("unconfirmed", "We couldn’t confirm your enquiry was sent. Please wait a few minutes before sending it again, or email {email}.", { email }), "error");
      } else if (code === "offline") {
        say(word("offline", "You seem to be offline. Nothing was sent: try again when you’re connected."), "error");
      } else {
        say(word("failed", "Sorry, that didn’t go through. Please try again, or email {email}.", { email }), "error");
      }
    }, { signal });
    form.addEventListener("reset", () => requestAnimationFrame(() => select?.sync()), { signal });

    registerPageCleanup(() => live.abort());
  });
}
