/* What the issues' words need mending, wherever they come from (beehiiv,
   or the live site's list): plain functions, so test/newsletter-repair.test.mjs
   runs them as they are. Used by beehiiv.ts. */

/* Links the issues were written with that lead nowhere (7 Dec 2026, the
   crawl of the live site), mended wherever an issue's words come from
   (beehiiv, or the live site's list):
   - an email address written as a web address (http://info@addd.io/),
     which a browser opens as a sign-in to the domain, made a mailto: link;
   - the old WordPress shop's pages on addd.io (/product/…, /products/…,
     /market/…, /product-tag/…), which have no page here and answer 404
     (vercel.ts): the link taken off, its words kept. The few that vercel.ts
     sends on to a page stay links. */
const MISWRITTEN_EMAIL = /<a href="https?:\/\/([^\s"/@:?#]+@[a-z0-9.-]+\.[a-z]{2,})\/?(?:[?#][^"]*)?"[^>]*>/gi;
const OLD_SHOP = /<a href="(?:https?:\/\/(?:www\.)?addd\.io)?(\/(?:product|products|market|product-tag)\/[^"?#]*)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
// the old shop's addresses vercel.ts (LEGACY_PAGES) sends on: keep these in step with it
const OLD_SHOP_KEPT = new Set([
  "/products/gd",
  "/products/addd-workshop",
  "/products/techblueprint",
  "/product/gd-report",
  "/product/gd-report-taster",
  "/product/optimising-early-stage-design-workflows-for-architects-the-ultimate-generative-design-report-taster",
  "/product/spacio",
  "/product/visoid",
]);
export function repair(html: string): string {
  return html
    .replace(MISWRITTEN_EMAIL, (_, address: string) => `<a href="mailto:${address}">`)
    .replace(OLD_SHOP, (link: string, path: string, words: string) => (OLD_SHOP_KEPT.has(path.replace(/\/+$/, "").toLowerCase()) ? link : words));
}

/* A description several issues share (7 Dec 2026, the crawl: 64 of 75
   issues had one of five, beehiiv's standing subtitles such as
   "Architecture. Technology. Workflows."), replaced by the issue's own
   opening words, about 155 characters cut at a word, so each issue's
   search summary says what it is about. Not the advertising some issues
   open on: beehiiv's ad network's blocks (a link marked _bhiiv=opp_) and
   the partner's or sponsor's section, each to the next rule or heading. */
const DESCRIPTION_MAX = 155;
const ADVERT = /<a\s[^>]*_bhiiv=opp_[\s\S]*?(?=<hr\b|<h[1-3]\b|$)/gi;
const PARTNER = /<h[1-3]\b[^>]*>(?:(?!<\/h[1-3]>)[\s\S])*?\b(?:partner|sponsor)[\s\S]*?(?=<hr\b|<h[1-3]\b(?![^>]*>(?:(?!<\/h)[\s\S])*?\b(?:partner|sponsor))|$)/gi;
export function openingWords(html: string): string {
  const text = html
    .replace(ADVERT, " ")
    .replace(PARTNER, " ")
    .replace(/<(script|style|figure|figcaption|table|h[1-6])\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&#x27;|&rsquo;/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= DESCRIPTION_MAX) return text;
  const cut = text.slice(0, DESCRIPTION_MAX - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 80)).replace(/[\s,;:.–—-]+$/, "")}…`;
}
