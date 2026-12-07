// The submissions route's reading of the Studio's question and of Formspark's answers (src/sanity/submissions-map.ts)
import assert from "node:assert/strict";
import { test } from "node:test";
import { labelOf, pageOf, problemOf, questionOf, submissionOf } from "../src/sanity/submissions-map.ts";

const q = (text) => new URLSearchParams(text);
const RAW = {
  id: "s1",
  formId: "5mH7W2tJ4",
  createdAt: "2026-12-07T10:00:00Z",
  data: {
    form: "contact",
    name: "Ada Lovelace",
    email: "ada@practice.co.uk",
    topic: "Workflow Workshop",
    message: "\nHello there\nSecond line",
    page: "/contact",
    site: "addd.io",
    submittedAt: "2026-12-07T10:00:00Z",
    companyName: "Analytical Engines",
    _gotcha: "",
  },
};

test("the question: a known form, a search Formspark takes, an opaque cursor", () => {
  assert.deepEqual(questionOf(q("")), { form: "", search: "", cursor: "" });
  assert.deepEqual(questionOf(q("form=blueprint&search=%20revit%20&cursor=abc_123")), { form: "blueprint", search: "revit", cursor: "abc_123" });
  assert.equal(questionOf(q("form=newsletter")), null);
  assert.equal(questionOf(q(`search=${"x".repeat(300)}`)), null);
  assert.equal(questionOf(q("cursor=has%20space")), null);
});

test("a submission: the known fields in order and labelled, the platform's own left out, others named", () => {
  const entry = submissionOf(RAW);
  assert.equal(entry.form, "contact");
  assert.equal(entry.at, "2026-12-07T10:00:00.000Z");
  assert.equal(entry.from, "Ada Lovelace");
  assert.equal(entry.email, "ada@practice.co.uk");
  assert.equal(entry.summary, "Hello there Second line");
  assert.deepEqual(
    entry.fields.map((field) => [field.name, field.label, field.kind]),
    [
      ["name", "Name", "text"],
      ["email", "Email", "email"],
      ["topic", "Enquiry about", "text"],
      ["message", "Message", "long"],
      ["page", "Sent from", "page"],
      ["companyName", "Company name", "text"],
    ],
  );
});

test("a submission with no name, a bad address or an unknown form still reads", () => {
  const entry = submissionOf({ id: "s2", createdAt: "2026-12-07T10:00:00Z", data: { form: "other", email: "not an address", consent: true } });
  assert.equal(entry.form, "");
  assert.equal(entry.from, "not an address");
  assert.equal(entry.email, undefined);
  assert.deepEqual(entry.fields.find((field) => field.name === "consent"), { name: "consent", label: "Agreed to the privacy policy", kind: "yes-no", value: "true" });
  assert.equal(submissionOf({ id: "s3", createdAt: "yesterday", data: {} }), null);
  assert.equal(submissionOf(null), null);
});

test("a page: its submissions, and the next cursor only when there is more", () => {
  assert.deepEqual(pageOf({ data: [RAW, { bad: true }], hasMore: true, nextCursor: "c2" }).next, "c2");
  assert.equal(pageOf({ data: [RAW], hasMore: true, nextCursor: "c2" }).submissions.length, 1);
  assert.equal(pageOf({ data: [], hasMore: false, nextCursor: "c2" }).next, null);
  assert.deepEqual(pageOf(null), { submissions: [], next: null });
});

test("Formspark's refusals as the Studio's problems", () => {
  assert.equal(problemOf(401, "").code, "not-connected");
  assert.equal(problemOf(403, "insufficient_scope").code, "not-connected");
  assert.equal(problemOf(403, "workspace_not_upgraded").code, "needs-upgrade");
  assert.equal(problemOf(429, "").status, 503);
  assert.equal(problemOf(500, "").code, "upstream");
});

test("a field's name as words", () => {
  assert.equal(labelOf("companyName"), "Company name");
  assert.equal(labelOf("phone_number"), "Phone number");
});
