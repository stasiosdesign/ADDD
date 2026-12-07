// The analytics route's reading of the Studio's question (src/sanity/analytics-query.ts)
import assert from "node:assert/strict";
import { test } from "node:test";
import { filterOf, periodOf } from "../src/sanity/analytics-query.ts";

const now = Date.parse("2026-12-07T10:30:00Z");
const q = (text) => new URLSearchParams(text);
const iso = (time) => new Date(time).toISOString();

test("the last 7 days: from midnight six days ago to now, by day, with the week before", () => {
  const period = periodOf(q("period=7d"), now);
  assert.equal(iso(period.since), "2026-12-01T00:00:00.000Z");
  assert.equal(iso(period.until), "2026-12-07T10:30:00.000Z");
  assert.equal(period.step, "day");
  assert.ok(period.previous);
  assert.equal(iso(period.previous.until), "2026-11-30T23:59:59.999Z");
});

test("the last 24 hours: 24 whole hours, by the hour", () => {
  const period = periodOf(q("period=24h"), now);
  assert.equal(iso(period.since), "2026-12-06T11:00:00.000Z");
  assert.equal(period.step, "hour");
});

test("the last 30 days has nothing before it to compare: Vercel keeps 30 days", () => {
  const period = periodOf(q("period=30d"), now);
  assert.equal(iso(period.since), "2026-11-08T00:00:00.000Z");
  assert.equal(period.previous, null);
});

test("two days of the editor's choosing, kept inside the history, ends swapped if need be", () => {
  const period = periodOf(q("from=2026-12-05&to=2026-10-01"), now);
  assert.equal(iso(period.since), "2026-11-08T00:00:00.000Z");
  assert.equal(iso(period.until), "2026-12-05T23:59:59.999Z");
});

test("a single day is read by the hour", () => {
  assert.equal(periodOf(q("from=2026-12-03&to=2026-12-03"), now).step, "hour");
});

test("days that can't be read are refused", () => {
  assert.throws(() => periodOf(q("from=yesterday&to=today"), now), /could not be read/);
});

test("filters: only the offered dimensions, each value quoted for Vercel", () => {
  assert.equal(filterOf(q("pages=/about&countries=GB&sneaky=1")), "requestPath eq '/about' and country eq 'GB'");
  assert.equal(filterOf(q("referrers=o'brien.com")), "referrerHostname eq 'o''brien.com'");
  assert.equal(filterOf(q("period=7d")), "");
});
