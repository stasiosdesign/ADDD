/* ============================================================
   /api/enquiry — the website's enquiry forms (2026-12-01)
   ============================================================
   One address for every conventional form on the site (the Contact page's
   enquiry, the Technology Blueprint's), a Vercel Function of its own like
   /api/subscribe, so it works on the static live site as on staging.

   It is the one place a form platform is plugged in, and it is not tied to
   any: the browser never talks to the platform. The function checks the
   submission again on the server (the same rules as the page), drops what
   a bot filled in, and hands a plain, normalised submission to whatever
   the deployment names:

     FORMS_ENDPOINT        where a submission is sent (a form platform's
                           endpoint, a webhook, an automation's URL). Unset:
                           every form answers "not-connected" and the page
                           says plainly that nothing was sent.
     FORMS_ENDPOINT_TOKEN  optional: sent as "Authorization: Bearer …"
     FORMS_FORMAT          optional: "json" (the default) or "form"
                           (application/x-www-form-urlencoded), whichever
                           the platform takes

   A platform with its own API shape needs only deliver() below changed.
   README, "Forms", lists what to set once a platform is chosen.

   What it never does: claim a submission was sent when the platform did not
   say so, retry a send that may have gone through, or put the endpoint or
   its token in an answer.
   ============================================================ */

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

// The forms the site has: what each may send, and what it must. A new form
// is a line here and data-form="<id>" on its <form> (enquiry-form.js).
export const FORMS = {
  contact: { fields: ["name", "email", "topic", "message"], required: ["name", "email", "topic", "message"] },
  blueprint: { fields: ["name", "email", "message", "consent"], required: ["name", "email", "message"] },
};
// the longest each field may be (characters)
const LIMITS = { name: 120, email: 254, topic: 120, message: 5000 };

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/** The submission checked: its clean values, or the fields that fail (by name) */
export function validate(input) {
  const form = typeof input?.form === "string" && Object.hasOwn(FORMS, input.form) ? input.form : "";
  if (!form) return { error: "bad-request" };
  const spec = FORMS[form];
  const values = {};
  const invalid = [];
  for (const name of spec.fields) {
    const raw = input[name];
    if (name === "consent") {
      values.consent = raw === true || raw === "yes" || raw === "on" || raw === "true";
      if (spec.required.includes(name) && !values.consent) invalid.push(name);
      continue;
    }
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > (LIMITS[name] ?? 500)) invalid.push(name);
    else if (name === "email" && value && !EMAIL.test(value)) invalid.push(name);
    else if (spec.required.includes(name) && !value) invalid.push(name);
    values[name] = value;
  }
  return invalid.length ? { error: "invalid", fields: invalid } : { form, values };
}

/** The submission handed to the platform: true only when it said it took it */
async function deliver(env, fetchImpl, submission) {
  const form = env.FORMS_FORMAT === "form";
  const headers = { accept: "application/json", "content-type": form ? "application/x-www-form-urlencoded" : "application/json" };
  if (env.FORMS_ENDPOINT_TOKEN) headers.authorization = `Bearer ${env.FORMS_ENDPOINT_TOKEN}`;
  const body = form
    ? new URLSearchParams(Object.entries(submission).map(([k, v]) => [k, String(v)])).toString()
    : JSON.stringify(submission);
  const response = await fetchImpl(env.FORMS_ENDPOINT, { method: "POST", headers, body, signal: AbortSignal.timeout(15_000) });
  return response.ok;
}

/** The whole journey, apart from Vercel's handler, so it can be tested without the network (test/enquiry.test.mjs) */
export async function handle(input, env, fetchImpl = fetch, now = () => new Date()) {
  // a field people never see: only a bot fills it in
  if (input?.website) return json(400, { ok: false, code: "rejected" });
  const checked = validate(input);
  if (checked.error === "bad-request") return json(400, { ok: false, code: "bad-request" });
  if (checked.error) return json(400, { ok: false, code: "invalid", fields: checked.fields });
  if (!env.FORMS_ENDPOINT) return json(503, { ok: false, code: "not-connected" });

  const page = typeof input.page === "string" && input.page.startsWith("/") ? input.page.slice(0, 200) : "";
  const submission = { form: checked.form, ...checked.values, page, site: "addd.io", submittedAt: now().toISOString() };
  let sent = false;
  try {
    sent = await deliver(env, fetchImpl, submission);
  } catch (error) {
    // a send that timed out may have arrived: never "not sent"
    console.error("[enquiry] delivery failed:", error?.name ?? "error");
    return json(502, { ok: false, code: error?.name === "TimeoutError" ? "unconfirmed" : "failed" });
  }
  if (!sent) {
    console.error("[enquiry] the form platform refused the submission");
    return json(502, { ok: false, code: "failed" });
  }
  return json(200, { ok: true, code: "sent" });
}

export async function POST(request) {
  // the site's own pages only
  let from = "";
  try {
    from = new URL(request.headers.get("origin") ?? "").host;
  } catch {}
  const host = request.headers.get("host");
  if (!from || !host || from !== host) return json(403, { ok: false, code: "rejected" });
  const type = request.headers.get("content-type") ?? "";
  const text = await request.text();
  if (text.length > 12_000) return json(413, { ok: false, code: "bad-request" });
  let input;
  try {
    input = type.includes("application/json") ? JSON.parse(text) : type.includes("application/x-www-form-urlencoded") ? Object.fromEntries(new URLSearchParams(text)) : null;
  } catch {
    input = null;
  }
  if (!input || typeof input !== "object") return json(400, { ok: false, code: "bad-request" });
  return handle(input, process.env);
}
