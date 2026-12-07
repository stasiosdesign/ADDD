// @ts-check
import { defineConfig, envField } from "astro/config";
import vercel from "@astrojs/vercel";

/* One codebase, built four ways. Which one comes from Vercel (VERCEL_ENV,
   and the branch for a review round), never from a hostname, so a custom
   domain changes nothing here:

   production   `main` on Vercel, and `npm run build` on your machine. Fully
                static: every page is built from the production dataset's
                published Sanity content and served as a file.
   staging      every other Vercel deployment: the `staging` branch (and any
                other branch pushed to GitHub). Each request is rendered by a
                Vercel Function from the staging dataset, so staging always
                has the latest content: published, or drafts in draft mode,
                which the Studio's Visual editor switches on
                (src/sanity/draft-mode/). Never indexed.
   review       a `review/<round>` branch (scripts/review-round.mjs): one round
                of Site Review, frozen. Fully static like production, but its
                content is the snapshot of the staging dataset committed on
                the branch (review/snapshot.json, src/sanity/snapshot.ts), so
                nothing edited in the Studio afterwards reaches it. Website
                comments on, editing off, never indexed. ADDD_REVIEW=1 builds
                one on your machine (on a branch that has a snapshot).
   development  `npm run dev`: staging's behaviour, on your machine. */
const { VERCEL_ENV, NODE_ENV, VERCEL_GIT_COMMIT_REF = "", ADDD_REVIEW } = process.env;
const deployment =
  VERCEL_GIT_COMMIT_REF.startsWith("review/") || ADDD_REVIEW === "1" ? "review"
  : VERCEL_ENV === "production" ? "production"
  : VERCEL_ENV === "preview" ? "staging"
  : VERCEL_ENV === "development" || NODE_ENV === "development" ? "development"
  : "production";
// Staging and development render every request; production and a review
// round are built once, as files
const onDemand = deployment === "staging" || deployment === "development";

// The site's public address (2026-11-29, the SEO audit), which the canonical
// links, the sharing tags, the sitemap and robots.txt name: PUBLIC_SITE_URL
// when it is set, else Vercel's production address for the project (its
// custom domain once one is connected, else the vercel.app one), else the
// vercel.app address. Every deployment names production's, staging too, so
// a canonical link always points at the live page.
// (2026-12-01, the move from beehiiv) the live domain, addd.io without www,
// named outright: Vercel's production address could as well be www.addd.io
// or the vercel.app one, and the canonical links must name one address only
// (www.addd.io and addd-io.vercel.app are sent on to it, vercel.ts and the
// project's domains).
const { PUBLIC_SITE_URL } = process.env;
const site = (PUBLIC_SITE_URL || "https://addd.io").replace(/\/+$/, "");

// Production and a review round: robots.txt and, for production, the
// sitemap, written once the pages are built. The sitemap lists every built
// page that doesn't ask not to be indexed (its robots meta: the held pages,
// the templates, the 404, the internal pages), at its clean address. A
// review round is never crawled.
/** @returns {import('astro').AstroIntegration} */
const crawlFiles = () => ({
  name: "addd:crawl-files",
  hooks: {
    "astro:build:done": async ({ dir, pages }) => {
      const { readFile, writeFile } = await import("node:fs/promises");
      if (deployment !== "production") {
        await writeFile(new URL("robots.txt", dir), "User-agent: *\nDisallow: /\n");
        return;
      }
      const urls = [];
      for (const { pathname } of pages) {
        const path = pathname.replace(/\.html$/, "").replace(/\/+$/, "");
        let html = "";
        try {
          html = await readFile(new URL(`${path || "index"}.html`, dir), "utf8");
        } catch {
          continue;
        }
        if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
        // the page's canonical address: the homepage with its slash
        urls.push(path ? `${site}/${path}` : `${site}/`);
      }
      const escape = (/** @type {string} */ s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].sort().map((url) => `  <url><loc>${escape(url)}</loc></url>`).join("\n")}\n</urlset>\n`;
      await writeFile(new URL("sitemap.xml", dir), sitemap);
      await writeFile(new URL("robots.txt", dir), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
    },
  },
});

// Staging and development only: the routes that switch draft mode on and off,
// and the Studio's publishing route. Production is built without them.
/** @returns {import('astro').AstroIntegration} */
const sanityRoutes = () => ({
  name: "addd:sanity-routes",
  hooks: {
    "astro:config:setup": ({ injectRoute }) => {
      injectRoute({ pattern: "/sanity/draft-mode/enable", entrypoint: "./src/sanity/draft-mode/enable.ts", prerender: false });
      injectRoute({ pattern: "/sanity/draft-mode/disable", entrypoint: "./src/sanity/draft-mode/disable.ts", prerender: false });
      // The Studio's live publishing, done on the server (src/sanity/publish/)
      injectRoute({ pattern: "/sanity/publish", entrypoint: "./src/sanity/publish/index.ts", prerender: false });
      // beehiiv's automations, read-only, for the Studio's report form (src/sanity/beehiiv/)
      injectRoute({ pattern: "/sanity/beehiiv/automations", entrypoint: "./src/sanity/beehiiv/automations.ts", prerender: false });
      // the live site's visitors, read-only, for the Studio's Analytics section (src/sanity/analytics.ts)
      injectRoute({ pattern: "/sanity/analytics", entrypoint: "./src/sanity/analytics.ts", prerender: false });
      // the enquiry forms' submissions, read-only, for the Studio's Submissions section (src/sanity/submissions.ts)
      injectRoute({ pattern: "/sanity/submissions", entrypoint: "./src/sanity/submissions.ts", prerender: false });
    },
  },
});

// Production only: a build stamp, dist/build.json, saying when the site was
// built and when its content was read: Sanity's own time as the build starts
// (contentFrom), so everything published before it is in this build. The
// Studio's publishing bar reads it (with the CORS header vercel.ts gives it)
// to tell an editor when a live publish has reached the site, comparing it
// with the publish's own time in Sanity. Without Sanity's answer, the stamp
// has builtAt alone.
/** @returns {import('astro').AstroIntegration} */
const buildStamp = () => {
  /** @type {string | undefined} */
  let contentFrom;
  return {
    name: "addd:build-stamp",
    hooks: {
      "astro:build:start": async () => {
        const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || "xqa8b0u9";
        const dataset = process.env.PUBLIC_SANITY_DATASET || "production";
        try {
          const response = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?query=now()`);
          if (response.ok) contentFrom = (await response.json()).result;
        } catch {}
      },
      // ...and the pages it holds ("/", "/about", "/reports/<slug>"), so the
      // Studio can say when a page's code isn't on the live site yet,
      // instead of linking to its 404 (2026-11-25)
      "astro:build:done": async ({ dir, pages }) => {
        const { writeFile } = await import("node:fs/promises");
        const paths = [...new Set(pages.map(({ pathname }) => `/${pathname.replace(/\.html$/, "").replace(/\/+$/, "")}`))].sort();
        const stamp = { builtAt: new Date().toISOString(), ...(contentFrom ? { contentFrom } : {}), deployment, pages: paths };
        await writeFile(new URL("build.json", dir), JSON.stringify(stamp));
      },
    },
  };
};

export default defineConfig({
  // Production: static, no adapter; Vercel serves `dist/` as files. Staging and
  // development render every request, through the Vercel adapter.
  output: onDemand ? "server" : "static",
  adapter: onDemand ? vercel() : undefined,

  site,

  integrations: [...(deployment === "production" ? [buildStamp()] : []), ...(onDemand ? [sanityRoutes()] : [crawlFiles()])],

  // Astro's own cross-site POST check would refuse the Studio's publishing
  // requests (they come from the Studio's origin). The publishing route
  // checks the caller itself: its origin against its own allow-list, and the
  // editor's Sanity session token (src/sanity/publish/). Nothing else here
  // takes a POST.
  security: { checkOrigin: false },

  env: {
    schema: {
      // A Sanity Viewer token, for draft mode on staging and in development.
      // Secret: read on the server at request time, never sent to a browser.
      SANITY_API_READ_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      // A Sanity Editor token, for /sanity/publish: writes to the production
      // dataset on the Studio's behalf. Secret, server-side, staging only.
      SANITY_API_WRITE_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      // The Vercel deploy hook for `main`: /sanity/publish calls it after every
      // live publish, so the static production site is rebuilt. Secret.
      VERCEL_DEPLOY_HOOK_URL: envField.string({ context: "server", access: "secret", optional: true }),
      // the newsletter from beehiiv (src/newsletter/beehiiv.ts): the API
      // (paid plans), or the publication's RSS feed (every plan)
      BEEHIIV_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      BEEHIIV_PUBLICATION_ID: envField.string({ context: "server", access: "secret", optional: true }),
      BEEHIIV_RSS_URL: envField.string({ context: "server", access: "secret", optional: true }),
      // A Vercel access token (team scope) for /sanity/analytics: reads Web
      // Analytics for the Studio. Secret, server-side, staging (Preview) only.
      VERCEL_ANALYTICS_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      // A Formspark API key (Read submissions only) for /sanity/submissions:
      // reads the enquiries for the Studio. Secret, server-side, staging (Preview) only.
      FORMSPARK_API_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },

  build: {
    // Each page is built as a flat file (about.html, not about/index.html),
    // which Vercel serves at its clean address, /about (vercel.ts,
    // cleanUrls), sending the old /about.html there; the links between pages
    // are clean and root-relative ("/about"), and so are the addresses Barba
    // fetches. (Where staging renders on request, the routes are clean
    // already; src/middleware.ts still answers an old .html address.)
    format: "file",
    // Pages are built 8 at a time, not one by one: each waits mostly on
    // Sanity, so a live publish's rebuild of 94 pages took ~24s of page
    // building on Vercel, one after another (17 Nov 2026); 8 at a time
    // builds the same files in a fraction of that (~3s locally, measured).
    concurrency: 8,
  },

  // Astro 7 strips the whitespace between elements by default, which would
  // close up the spaces between inline elements the design relies on. Keep
  // the markup's whitespace exactly as written.
  compressHTML: false,

  // The toolbar injects its own UI into the page in development; keep the
  // dev server rendering the site and nothing else.
  devToolbar: { enabled: false },

  vite: {
    // The deployment, fixed at build time (src/env.d.ts). Code that only
    // staging needs checks it, so a production build leaves that code out.
    define: { __DEPLOYMENT__: JSON.stringify(deployment) },
    // The Sanity Studio in studio/ is its own app: its rebuilds while it runs
    // beside the site must not reload the site's dev server.
    server: { watch: { ignored: ["**/studio/**"] } },
    build: {
      // The stylesheets and scripts are bundled — one hashed file each, so a
      // deploy can never be served stale — but left exactly as written. The
      // minifiers rewrite code for their target browsers: the CSS one turns
      // media queries into range syntax that Safari before 16.4 ignores and
      // drops -webkit-backdrop-filter; the JS one introduces ES2021 syntax
      // the ES2020 source never used. Either would change how the site runs
      // in browsers it works in today. Vercel compresses both in transit.
      //
      // The stylesheet is minified since 2026-11-29 (the performance audit):
      // it holds the first paint, and minified it is 44 KB on the wire
      // instead of 122 KB. The rewrite above was Lightning CSS's (Vite's
      // default) aimed at Safari 16: esbuild, aimed at Safari 14, writes no
      // range syntax and keeps every -webkit- property (it adds a few
      // prefixes), checked on the whole bundle. The script stays as written.
      minify: false,
      cssMinify: "esbuild",
      cssTarget: ["safari14", "chrome100", "firefox100", "edge100"],
    },
  },
});
