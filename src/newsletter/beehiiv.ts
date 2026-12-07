/* ============================================================
   The ADDDitive newsletter, from beehiiv (2026-11-16)
   ============================================================
   Every newsletter is written, managed and sent in beehiiv; the site reads
   the published ones and gives each a card on /newsletter and a page of
   its own at /newsletter/<slug>. Nothing is copied by hand.

   Where the posts come from, by the variables set (.env.example):
     - BEEHIIV_API_KEY and BEEHIIV_PUBLICATION_ID: beehiiv's API v2 (paid
       plans), each post's full content included (its RSS rendering, the
       version beehiiv makes for other sites: minimal styling);
     - else BEEHIIV_RSS_URL: the publication's RSS feed (every plan);
     - neither (a copy on a computer without the keys, 2026-11-30): the
       live site's own published list, /newsletter.json (newsletter.json.ts:
       every issue as the pages show it), so `npm run dev` shows the real
       issues with no key on the machine. The keys stay in Vercel.

   That same list is the fallback when beehiiv fails, or answers that
   there are no published posts at all (2026-11-30): before, a build then
   failed (every publish from the Studio with it, until beehiiv was back),
   and a page rendered on request with nothing kept threw. Now the last
   published issues are used, and the log says so. Only when beehiiv and
   the live site both fail does a build fail (Vercel keeps the last good
   deployment), and a page on request says the issues can't be shown just
   now (newsletterPosts: null) rather than erroring.

   Only what is public and already out: published (beehiiv's "confirmed"),
   its publish date passed (so a scheduled post waits), on the web (not
   email-only), for free readers (not premium-only), not hidden from the
   feed. One post per id and per slug, newest first.

   When it is read:
     - production (static): once per build. A build is started by beehiiv
       (a webhook: api/beehiiv.js) when a post is sent, updated or deleted,
       and once a day besides (vercel.ts, crons). beehiiv is given time: up
       to five tries of 20 seconds each;
     - staging and development (rendered on request): kept in memory for
       CACHE_MS, and on an error the last good list is served if there is
       one. A visitor is waiting: two quick tries, then the fallback (12 seconds a
       try, a "wait" from beehiiv cut to 3).
   The API key stays on the server: it is read at build time (production)
   or in the Vercel Function (staging), never sent to a browser.
   ============================================================ */
import { BEEHIIV_API_KEY, BEEHIIV_PUBLICATION_ID, BEEHIIV_RSS_URL } from "astro:env/server";
import { transform } from "ultrahtml";
import sanitize from "ultrahtml/transformers/sanitize";
import { openingWords, repair } from "./repair";

export type NewsletterPost = {
  id: string;
  slug: string;
  title: string;
  /** beehiiv's subtitle, or its preview text */
  description: string;
  /** ISO date it was published (its displayed date where it has one) */
  date: string;
  /** the thumbnail, or the site's stand-in */
  image: string;
  imageIsOwn: boolean;
  tags: string[];
  authors: string[];
  /** its content, cleaned: the site's styles apply, nothing of beehiiv's */
  html: string;
  /** how long it takes to read, where known (e.g. "6 minutes") */
  readTime?: string;
  /** another issue has the same title: its page's title names its date too */
  sharedTitle?: boolean;
};

const API = "https://api.beehiiv.com/v2";
const FALLBACK_IMAGE = "/assets/images/allister-presenting.jpg";
const CACHE_MS = 10 * 60 * 1000;
const onDemand = __DEPLOYMENT__ === "staging" || __DEPLOYMENT__ === "development";
// a build waits for beehiiv; a page a visitor is waiting for doesn't
const TRIES = onDemand ? 2 : 5;
const TIMEOUT_MS = onDemand ? 12_000 : 20_000;
// the live site's published list (newsletter.json.ts): the static
// production site, never this deployment itself
// at the live domain, else at the project's own vercel.app address, which
// always serves the production deployment (2026-12-01: while addd.io was
// still beehiiv's website, the domain had no such list)
const SITE_LISTS = [...new Set([import.meta.env.SITE ?? "", "https://addd-io.vercel.app"].filter(Boolean).map((origin) => `${origin.replace(/\/+$/, "")}/newsletter.json`))];
const SITE_LIST = SITE_LISTS.join(" or ");

/** Where the issues come from: beehiiv's API or RSS feed, or, without the keys, the live site's published list */
export const newsletterSource = (): "api" | "rss" | "site" =>
  BEEHIIV_API_KEY && BEEHIIV_PUBLICATION_ID ? "api" : BEEHIIV_RSS_URL ? "rss" : "site";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A request, retried when beehiiv asks us to wait (202: content still rendering; 429: too many) or briefly fails. Also used by the Studio's read-only automations list (src/sanity/beehiiv/). */
export async function request(url: string, init: RequestInit = {}, tries = TRIES): Promise<Response> {
  let last = "";
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.ok && response.status !== 202) return response;
      last = `${response.status} ${response.statusText}`;
      if (response.status !== 202 && response.status !== 429 && response.status < 500) break;
      if (attempt === tries) break;
      const wait = Number(response.headers.get("retry-after"));
      await sleep(Number.isFinite(wait) && wait > 0 ? Math.min(wait, onDemand ? 3 : 30) * 1000 : 1000 * attempt);
    } catch (error) {
      last = String(error);
      if (attempt < tries) await sleep(1000 * attempt);
    }
  }
  throw new Error(`beehiiv: ${url.replace(/\?.*/, "")} failed (${last})`);
}

// ---- embedded media (2026-11-19) ------------------------------------------
// beehiiv's YouTube and Vimeo blocks arrive as iframes, which the cleaning
// below drops (it keeps no frame of anyone's). Each is set aside first as a
// marker the cleaning keeps, then put back as a player of the site's own
// making: YouTube's privacy-enhanced address or Vimeo's, nothing else of
// the original tag. A frame from anywhere else becomes a plain link to it.
const YOUTUBE = /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/i;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/i;
function player(src: string): string {
  const youtube = src.match(YOUTUBE)?.[1];
  const vimeo = src.match(VIMEO)?.[1];
  const url = youtube ? `https://www.youtube-nocookie.com/embed/${youtube}` : vimeo ? `https://player.vimeo.com/video/${vimeo}` : "";
  if (url) {
    const title = youtube ? "YouTube video" : "Vimeo video";
    return `<figure class="post-embed"><iframe src="${url}" title="${title}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></figure>`;
  }
  return /^https:\/\/[^"<>\s]+$/.test(src) ? `<p><a href="${src}" target="_blank" rel="noopener">Open the embedded content</a></p>` : "";
}

/** About how long a post takes to read, from its words (230 a minute), e.g. "6 minutes" */
export function readingTime(html: string): string | undefined {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (!words) return undefined;
  const minutes = Math.max(1, Math.round(words / 230));
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

// ---- cleaning a post's HTML ---------------------------------------------
// Kept: the words and their structure, links, images, tables, embeds (above).
// Dropped: scripts, styles, forms, tracking pixels, beehiiv's own classes
// and inline styles (the site's prose styles take over: styles.css .prose).
const ALLOWED = [
  "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "sub", "sup", "small", "mark", "code", "pre",
  "a", "ul", "ol", "li", "blockquote", "figure", "figcaption", "img", "picture", "source", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "div", "span", "section", "article",
];
const KEEP_ATTRIBUTES: Record<string, string[]> = {
  href: ["a"],
  src: ["img", "source"],
  srcset: ["img", "source"],
  alt: ["img"],
  width: ["img"],
  height: ["img"],
  colspan: ["td", "th"],
  rowspan: ["td", "th"],
  title: ["a", "img"],
};
async function clean(html: string): Promise<string> {
  // the post's body alone: beehiiv's RSS rendering wraps it in .beehiiv__body
  let body = html.match(/<div[^>]+class="[^"]*beehiiv__body[^"]*"[^>]*>([\s\S]*)<\/div>\s*$/i)?.[1] ?? html;
  // the embeds, set aside as markers the sanitizer keeps (player, above)
  const embeds: string[] = [];
  body = body.replace(/<iframe\b[^>]*\bsrc="([^"]+)"[^>]*>(?:[\s\S]*?<\/iframe>)?/gi, (_, src: string) => {
    embeds.push(player(src.replace(/&amp;/g, "&")));
    return `<p>@@embed-${embeds.length - 1}@@</p>`;
  });
  const out = await transform(body, [
    sanitize({
      // any other element is unwrapped (its words kept); these go whole
      unblockElements: ALLOWED,
      dropElements: ["script", "style", "noscript", "form", "input", "button", "select", "textarea", "iframe", "svg", "object", "embed", "head", "title", "meta", "link"],
      allowComments: false,
    }),
  ]);
  const cleaned = out
    // only these attributes, each on its own elements: no class, style, id
    // or handler of beehiiv's (the sanitizer's own attribute list keeps them)
    .replace(/<([a-z][a-z0-9]*)(\s[^>]*?)?(\/?)>/gi, (_, tag: string, attrs = "", end: string) => {
      const keep = [...attrs.matchAll(/([\w:-]+)(?:\s*=\s*"([^"]*)")?/g)]
        .filter(([, name]) => KEEP_ATTRIBUTES[name.toLowerCase()]?.includes(tag.toLowerCase()))
        .map(([, name, value = ""]) => ` ${name.toLowerCase()}="${value}"`)
        .join("");
      return `<${tag}${keep}${end}>`;
    })
    // no script in a link
    .replace(/\shref="\s*(?:javascript|data|vbscript):[^"]*"/gi, "")
    // links out open in a new tab, safely
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"')
    // images load as they come near, and decode off the main thread
    .replace(/<img /g, '<img loading="lazy" decoding="async" ')
    // no tracking pixels (1 × 1 images)
    .replace(/<img[^>]*\b(width="1"[^>]*height="1"|height="1"[^>]*width="1")[^>]*>/g, "")
    // no empty paragraphs and wrappers left behind
    .replace(/<(p|div|span)>\s*(?:&nbsp;)?\s*<\/\1>/g, "")
    // the embeds back, as the site's own players
    .replace(/<p>@@embed-(\d+)@@<\/p>/g, (_, n: string) => embeds[Number(n)] ?? "")
    .trim();
  // the links that lead nowhere, mended (below)
  return repair(cleaned);
}

const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "issue";

/** Newest first, and one per id and per slug; a description several share made the issue's own, a title several share marked */
function tidy(posts: NewsletterPost[]): NewsletterPost[] {
  const counter = (key: (post: NewsletterPost) => string) => {
    const counts = new Map<string, number>();
    for (const post of posts) counts.set(key(post), (counts.get(key(post)) ?? 0) + 1);
    return (post: NewsletterPost) => counts.get(key(post)) ?? 0;
  };
  const sameDescription = counter((post) => post.description.trim().toLowerCase());
  const sameTitle = counter((post) => post.title.trim().toLowerCase());
  for (const post of posts) {
    if (!post.description.trim() || sameDescription(post) > 1) post.description = openingWords(post.html) || post.description;
    post.sharedTitle = sameTitle(post) > 1;
  }
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return posts
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((post) => {
      if (!post.title || ids.has(post.id)) return false;
      let slug = post.slug;
      for (let n = 2; slugs.has(slug); n++) slug = `${post.slug}-${n}`;
      post.slug = slug;
      ids.add(post.id);
      slugs.add(slug);
      return true;
    });
}

// ---- the API (paid plans) ------------------------------------------------
type ApiPost = {
  id: string;
  title?: string;
  subtitle?: string;
  preview_text?: string;
  slug?: string;
  thumbnail_url?: string;
  publish_date?: number;
  displayed_date?: number;
  status?: string;
  audience?: string;
  platform?: string;
  hidden_from_feed?: boolean;
  authors?: string[];
  content_tags?: string[];
  content?: { free?: { rss?: string; web?: string } };
};

async function fromApi(): Promise<NewsletterPost[]> {
  const now = Date.now() / 1000;
  const posts: NewsletterPost[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const query = new URLSearchParams({
      status: "confirmed",
      expand: "free_rss_content",
      order_by: "publish_date",
      direction: "desc",
      hidden_from_feed: "false",
      limit: "50",
      page: String(page),
    });
    const response = await request(`${API}/publications/${BEEHIIV_PUBLICATION_ID}/posts?${query}`, {
      headers: { Authorization: `Bearer ${BEEHIIV_API_KEY}`, Accept: "application/json" },
    });
    const body = (await response.json()) as { data?: ApiPost[]; total_pages?: number };
    pages = Math.max(1, body.total_pages ?? 1);
    for (const post of body.data ?? []) {
      const published = post.publish_date ?? 0;
      // public and already out: published, its time passed, on the web, for free readers, in the feed
      if (post.status !== "confirmed" || !published || published > now) continue;
      if (post.platform === "email" || post.audience === "premium" || post.hidden_from_feed) continue;
      const content = post.content?.free?.rss ?? post.content?.free?.web ?? "";
      posts.push({
        id: post.id,
        slug: post.slug ? slugify(post.slug) : slugify(post.title ?? post.id),
        title: post.title?.trim() ?? "",
        description: (post.subtitle || post.preview_text || "").trim(),
        date: new Date((post.displayed_date || published) * 1000).toISOString(),
        image: post.thumbnail_url || FALLBACK_IMAGE,
        imageIsOwn: Boolean(post.thumbnail_url),
        tags: (post.content_tags ?? []).filter(Boolean),
        authors: (post.authors ?? []).filter(Boolean),
        html: content ? await clean(content) : "",
      });
      const added = posts[posts.length - 1];
      added.readTime = readingTime(added.html);
    }
  }
  return tidy(posts);
}

// ---- the RSS feed (every plan) -------------------------------------------
const decode = (text: string) =>
  text
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&")
    .trim();
const tagOf = (xml: string, name: string) => {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decode(match[1].trim()) : "";
};

async function fromRss(): Promise<NewsletterPost[]> {
  const response = await request(BEEHIIV_RSS_URL!, { headers: { Accept: "application/rss+xml, application/xml" } });
  const xml = await response.text();
  const now = Date.now();
  const posts: NewsletterPost[] = [];
  for (const item of xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? []) {
    const link = tagOf(item, "link");
    const date = new Date(tagOf(item, "pubDate"));
    if (Number.isNaN(date.getTime()) || date.getTime() > now) continue;
    const image = item.match(/<enclosure[^>]+url="([^"]+)"/i)?.[1] ?? item.match(/<media:content[^>]+url="([^"]+)"/i)?.[1] ?? "";
    const content = tagOf(item, "content:encoded") || tagOf(item, "description");
    const title = tagOf(item, "title");
    posts.push({
      id: tagOf(item, "guid") || link || title,
      slug: slugify(link.replace(/\/+$/, "").split("/").pop() || title),
      title,
      description: tagOf(item, "description").replace(/<[^>]+>/g, "").slice(0, 280),
      date: date.toISOString(),
      image: image || FALLBACK_IMAGE,
      imageIsOwn: Boolean(image),
      tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/gi)].map((m) => decode(m[1])).filter(Boolean),
      authors: [tagOf(item, "dc:creator") || tagOf(item, "author")].filter(Boolean),
      html: content ? await clean(content) : "",
    });
  }
  return tidy(posts);
}

// ---- the live site's published list (2026-11-30) ---------------------------
// What newsletter.json.ts serves: the same issues the live pages show,
// cleaned already. Read without a key, so a computer without beehiiv's keys
// shows the real issues, and kept as the fallback when beehiiv fails.
type ListedIssue = { id: string; slug: string; title?: string; subtitle?: string; date: string; readTime?: string; author?: string; image?: string; tags?: string[]; html?: string };

async function fromSite(): Promise<NewsletterPost[]> {
  let body: { source?: string | null; items?: ListedIssue[] } = {};
  for (const url of SITE_LISTS) {
    try {
      const response = await request(url, { headers: { Accept: "application/json" } }, 2);
      body = (await response.json()) as typeof body;
      if (body.source === "beehiiv") break;
    } catch {
      body = {};
    }
  }
  if (body.source !== "beehiiv") throw new Error(`the live site's list (${SITE_LIST}) has no issues from beehiiv`);
  return tidy(
    (body.items ?? []).map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title?.trim() ?? "",
      description: item.subtitle?.trim() ?? "",
      date: item.date,
      image: item.image || FALLBACK_IMAGE,
      imageIsOwn: Boolean(item.image),
      tags: item.tags ?? [],
      authors: item.author ? item.author.split(", ").filter(Boolean) : [],
      html: repair(item.html ?? ""),
      readTime: item.readTime,
    })),
  );
}

/** beehiiv's issues; if beehiiv fails, or says there are none, the last published ones */
async function load(): Promise<NewsletterPost[]> {
  const source = newsletterSource();
  if (source === "site") return fromSite();
  let posts: NewsletterPost[];
  try {
    posts = source === "api" ? await fromApi() : await fromRss();
  } catch (error) {
    const kept = await fromSite().catch(() => null);
    if (!kept?.length) throw error;
    console.warn(`[newsletter] ${error instanceof Error ? error.message : error}: showing the ${kept.length} issues last published (${SITE_LIST}) instead`);
    return kept;
  }
  if (posts.length) return posts;
  // none at all: believed only if the published list has none either (an
  // answer emptied by a passing fault must not empty the page)
  const kept = await fromSite().catch(() => null);
  if (kept?.length) {
    console.warn(`[newsletter] beehiiv answered with no published posts: showing the ${kept.length} issues last published (${SITE_LIST}) instead`);
    return kept;
  }
  return posts;
}

// ---- the list, once per build or kept a while ------------------------------
let cache: { at: number; posts: NewsletterPost[] } | null = null;
let pending: Promise<NewsletterPost[]> | null = null;

/**
 * Every public newsletter, newest first. On a page rendered on request,
 * null when no list can be had just now (beehiiv and the live site both
 * failing, nothing kept): the page says so. A build fails instead, so
 * Vercel keeps serving the last good deployment.
 */
export async function newsletterPosts(): Promise<NewsletterPost[] | null> {
  if (cache && (!onDemand || Date.now() - cache.at < CACHE_MS)) return cache.posts;
  pending ??= load()
    .then((posts) => {
      cache = { at: Date.now(), posts };
      return posts;
    })
    .finally(() => {
      pending = null;
    });
  try {
    return await pending;
  } catch (error) {
    if (!onDemand) throw error;
    console.error(`[newsletter] no issues to show: ${error instanceof Error ? error.message : error}`);
    return cache?.posts ?? null;
  }
}

export async function newsletterPost(slug: string): Promise<NewsletterPost | null> {
  return (await newsletterPosts())?.find((post) => post.slug === slug) ?? null;
}

export const newsletterDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
