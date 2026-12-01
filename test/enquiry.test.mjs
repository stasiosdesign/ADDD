/* api/enquiry.js, tested with no network at all: the form platform is a
   stand-in (fake), recording every call. `npm run test:site`. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { handle, POST, validate } from "../api/enquiry.js";

const SET = { FORMS_ENDPOINT: "https://forms.example.com/hook" };
const GOOD = { form: "contact", name: "Ada", email: "ada@practice.co.uk", topic: "Workflow Workshop", message: "Hello", page: "/contact" };
const NOW = () => new Date("2026-12-01T10:00:00Z");

function fake(status = 200, { throws } = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (throws) throw Object.assign(new Error(throws), { name: throws });
    return new Response("{}", { status });
  };
  return { calls, fetchImpl };
}
const read = async (response) => ({ status: response.status, body: await response.json() });

test("with no platform set, nothing is sent and the form is told so", async () => {
  const f = fake();
  const { status, body } = await read(await handle(GOOD, {}, f.fetchImpl));
  assert.equal(status, 503);
  assert.equal(body.code, "not-connected");
  assert.equal(f.calls.length, 0);
});

test("the fields that fail are named, and nothing is sent", async () => {
  const f = fake();
  const { status, body } = await read(await handle({ ...GOOD, email: "nope", message: " " }, SET, f.fetchImpl));
  assert.equal(status, 400);
  assert.equal(body.code, "invalid");
  assert.deepEqual(body.fields.sort(), ["email", "message"]);
  assert.equal(f.calls.length, 0);
});

test("an unknown form, or a bot's, is refused", async () => {
  const f = fake();
  assert.equal((await read(await handle({ ...GOOD, form: "other" }, SET, f.fetchImpl))).body.code, "bad-request");
  assert.equal((await read(await handle({ ...GOOD, website: "spam" }, SET, f.fetchImpl))).body.code, "rejected");
  assert.equal(f.calls.length, 0);
});

test("a good submission is handed to the platform, normalised, and said to be sent", async () => {
  const f = fake(200);
  const { status, body } = await read(await handle({ ...GOOD, extra: "dropped" }, { ...SET, FORMS_ENDPOINT_TOKEN: "t0ken" }, f.fetchImpl, NOW));
  assert.equal(status, 200);
  assert.equal(body.code, "sent");
  assert.equal(f.calls.length, 1);
  const sent = JSON.parse(f.calls[0].init.body);
  assert.deepEqual(sent, { form: "contact", name: "Ada", email: "ada@practice.co.uk", topic: "Workflow Workshop", message: "Hello", page: "/contact", site: "addd.io", submittedAt: "2026-12-01T10:00:00.000Z" });
  assert.equal(f.calls[0].init.headers.authorization, "Bearer t0ken");
  assert.ok(!JSON.stringify(body).includes("t0ken"));
});

test("the Blueprint's tick box is sent as true or false, and form encoding is available", async () => {
  const f = fake(200);
  const blueprint = { form: "blueprint", name: "Ada", email: "ada@practice.co.uk", message: "Hi", consent: true };
  await handle(blueprint, { ...SET, FORMS_FORMAT: "form" }, f.fetchImpl, NOW);
  const params = new URLSearchParams(f.calls[0].init.body);
  assert.equal(params.get("consent"), "true");
  assert.equal(f.calls[0].init.headers["content-type"], "application/x-www-form-urlencoded");
  assert.equal(validate({ ...blueprint, consent: undefined }).values.consent, false);
});

test("a platform that refuses, fails or times out is never called a success", async () => {
  assert.equal((await read(await handle(GOOD, SET, fake(500).fetchImpl))).body.code, "failed");
  assert.equal((await read(await handle(GOOD, SET, fake(200, { throws: "TypeError" }).fetchImpl))).body.code, "failed");
  assert.equal((await read(await handle(GOOD, SET, fake(200, { throws: "TimeoutError" }).fetchImpl))).body.code, "unconfirmed");
});

test("only the site's own pages may post", async () => {
  const request = (origin) => new Request("https://addd.io/api/enquiry", { method: "POST", headers: { origin, host: "addd.io", "content-type": "application/json" }, body: JSON.stringify(GOOD) });
  assert.equal((await POST(request("https://elsewhere.com"))).status, 403);
  assert.equal((await POST(request("null"))).status, 403);
});
