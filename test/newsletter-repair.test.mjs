// The mending of the newsletter issues' links and descriptions (src/newsletter/repair.ts)
import assert from "node:assert/strict";
import { test } from "node:test";
import { openingWords, repair } from "../src/newsletter/repair.ts";

test("an email address written as a web address becomes a mailto: link", () => {
  assert.equal(repair('<a href="http://info@addd.io/" target="_blank" rel="noopener">info@addd.io</a>'), '<a href="mailto:info@addd.io">info@addd.io</a>');
  assert.equal(repair('<a href="https://info@aectechjobs.com/">jobs</a>'), '<a href="mailto:info@aectechjobs.com">jobs</a>');
});

test("links to the old shop's missing pages are taken off, their words kept", () => {
  assert.equal(repair('<p>Try <a href="https://addd.io/product/skema-ai" target="_blank" rel="noopener">Skema</a>.</p>'), "<p>Try Skema.</p>");
  assert.equal(repair('<a href="http://addd.io/products/snaptrude/">Snaptrude</a>'), "Snaptrude");
  assert.equal(repair('<a href="https://www.addd.io/market/dto"><strong>DTO</strong></a>'), "<strong>DTO</strong>");
  assert.equal(repair('<a href="/product-tag/ai">AI</a>'), "AI");
});

test("the old shop's addresses that are sent on, and every other link, stay", () => {
  const kept = [
    '<a href="https://addd.io/product/gd-report/" target="_blank" rel="noopener">GD</a>',
    '<a href="https://addd.io/products/gd">GD</a>',
    '<a href="https://addd.io/reports" target="_blank" rel="noopener">Reports</a>',
    '<a href="https://example.com/product/x" target="_blank" rel="noopener">x</a>',
    '<a href="mailto:info@addd.io">mail</a>',
  ];
  for (const link of kept) assert.equal(repair(link), link);
});

test("an issue's opening words, without its headings, cut at a word", () => {
  const words = openingWords(`<h1>Title</h1><p>Hello&nbsp;there &amp; welcome. ${"This issue keeps going for a while. ".repeat(8)}</p>`);
  assert.ok(words.startsWith("Hello there & welcome."));
  assert.ok(words.length <= 155, words);
  assert.ok(words.endsWith("…"));
  assert.equal(openingWords("<p>Short one.</p>"), "Short one.");
});

test("an email address with the newsletter's tracking still becomes a mailto: link", () => {
  assert.equal(repair('<a href="https://info@aectechjobs.com?utm_source=x&amp;utm_medium=y" target="_blank" rel="noopener">jobs</a>'), '<a href="mailto:info@aectechjobs.com">jobs</a>');
});

test("the opening words leave out the advertising an issue opens on", () => {
  const advert = '<div><a href="https://ad.example/?_bhiiv=opp_1"><img src="a.png"></a></div><p>Buy this thing now.</p><hr>';
  const partner = "<h2>This week&#39;s partner: DTO</h2><p>Decades of standards.</p><hr>";
  assert.equal(openingWords(`${advert}<p>Hey there, the real issue.</p>`), "Hey there, the real issue.");
  assert.equal(openingWords(`${partner}<p>Hey there, the real issue.</p>`), "Hey there, the real issue.");
  assert.equal(openingWords(`<p>Hello.</p><h2>Our partner</h2><p>Sponsored words.</p><h2>Back to it</h2><p>More.</p>`), "Hello. More.");
});
