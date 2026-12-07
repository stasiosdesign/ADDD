/* How Vercel builds and serves the site: vercel.json's settings, as code that
   runs at the start of each build, so a setting can depend on the deployment.
   (Vercel reads this or a vercel.json, never both.)

   Clean addresses (/about) with the old .html ones sent on to them (below),
   and headers. Production is `main`
   (VERCEL_ENV "production"); every other deployment, staging included, is
   "preview". A review round (a `review/<round>` branch, astro.config.mjs) is a
   preview too, but built as files like production. */
import type { VercelConfig } from '@vercel/config/v1';

const preview = process.env.VERCEL_ENV === 'preview';
const review = (process.env.VERCEL_GIT_COMMIT_REF ?? '').startsWith('review/');
// The deployments rendered on request
const staging = preview && !review;

/* The old site's addresses (2026-12-01, the move from beehiiv): addd.io was
   the newsletter's beehiiv website until this site took the domain over.
   Each of its pages is sent on, permanently (308, the query kept), to the
   page that now says the same thing, so links and search results that point
   at the old addresses still arrive; www.addd.io itself is sent to addd.io
   by the project's domains (Vercel). Read from beehiiv's sitemap on the day:
   its 74 issues (/p/<its slug>), each to the issue here (the site's slugs
   are beehiiv's cut to 80 characters, a repeat ending -2), and its other
   pages to their match. Nothing here changes as new issues are sent: they
   only ever have the site's own addresses. */
const LEGACY_ISSUES: [string, string][] = [
  ["10-things-architects-actually-took-away-from-the-riba-ai-in-practice-summit-if-you-weren-t-in-the-ro", "10-things-architects-actually-took-away-from-the-riba-ai-in-practice-summit-if-y"],
  ["10-things-architects-actually-took-away-from-the-riba-ai-in-practice-summit-if-you-weren-t-in-the-ro-9bb1", "10-things-architects-actually-took-away-from-the-riba-ai-in-practice-summit-if-y-2"],
  ["175m-in-a-week-and-why-architects-don-t-need-sketchup", "175m-in-a-week-and-why-architects-don-t-need-sketchup"],
  ["2-years-ago-i-bought-a-house-then-quit-my-job-in-the-same-month-what-s-happened-since-has-been-unbel", "2-years-ago-i-bought-a-house-then-quit-my-job-in-the-same-month-what-s-happened-"],
  ["2-years-ago-i-bought-a-house-then-quit-my-job-in-the-same-month-what-s-happened-since-has-been-unbel-e877", "2-years-ago-i-bought-a-house-then-quit-my-job-in-the-same-month-what-s-happened--2"],
  ["400-tools-12-months-one-big-insight-software-alone-isn-t-the-answer-workflows-are", "400-tools-12-months-one-big-insight-software-alone-isn-t-the-answer-workflows-ar"],
  ["5-surprising-numbers-from-the-riba-ai-survey-2026", "5-surprising-numbers-from-the-riba-ai-survey-2026"],
  ["7-000-messages-about-ai-in-aec-five-things-stand-out-5269", "7-000-messages-about-ai-in-aec-five-things-stand-out-5269"],
  ["addd-special-i-ll-be-in-chicago-7-11-september-let-s-meet-and-talk-practice-tech", "addd-special-i-ll-be-in-chicago-7-11-september-let-s-meet-and-talk-practice-tech"],
  ["addditive-building-the-digital-architect", "addditive-building-the-digital-architect"],
  ["addditive-building-the-digital-architect-107a", "addditive-building-the-digital-architect-107a"],
  ["addditive-building-the-digital-architect-320b", "addditive-building-the-digital-architect-320b"],
  ["addditive-building-the-digital-architect-7f2f452413cb871c", "addditive-building-the-digital-architect-7f2f452413cb871c"],
  ["after-speaking-to-100-architecture-practices-here-s-my-view-software-cost-is-becoming-structurally-u", "after-speaking-to-100-architecture-practices-here-s-my-view-software-cost-is-bec"],
  ["ai-in-architecture-riba-report-insights-and-a-reality-check-2cca", "ai-in-architecture-riba-report-insights-and-a-reality-check-2cca"],
  ["ai-in-the-built-environment-free-download", "ai-in-the-built-environment-free-download"],
  ["ai-relies-on-the-data-structure-that-architects-don-t-have-plus-access-my-database-of-1600-solutions", "ai-relies-on-the-data-structure-that-architects-don-t-have-plus-access-my-databa"],
  ["ai-relies-on-the-data-structure-that-architects-don-t-have-plus-access-my-database-of-1600-solutions-9c98", "ai-relies-on-the-data-structure-that-architects-don-t-have-plus-access-my-databa-2"],
  ["an-architect-told-me-my-tool-stack-is-a-waste-of-money-he-is-half-right", "an-architect-told-me-my-tool-stack-is-a-waste-of-money-he-is-half-right"],
  ["architects-this-is-our-february-2020-moment-for-workflows-ai-won-t-disrupt-design-first-it-will-disr", "architects-this-is-our-february-2020-moment-for-workflows-ai-won-t-disrupt-desig"],
  ["architecture-firms-sit-on-a-goldmine-of-knowledge-so-why-aren-t-they-using-it", "architecture-firms-sit-on-a-goldmine-of-knowledge-so-why-aren-t-they-using-it"],
  ["atn-influencer-day-the-new-layer-of-architecture-communication", "atn-influencer-day-the-new-layer-of-architecture-communication"],
  ["compliance-software-in-aec-19-tools-4-categories", "compliance-software-in-aec-19-tools-4-categories"],
  ["every-future-aec-tech-shift-in-2026-will-start-at-one-of-these-events-and-no-it-s-not-autodesk-unive", "every-future-aec-tech-shift-in-2026-will-start-at-one-of-these-events-and-no-it-"],
  ["every-future-aec-tech-shift-in-2026-will-start-at-one-of-these-events-and-no-it-s-not-autodesk-unive-44b3", "every-future-aec-tech-shift-in-2026-will-start-at-one-of-these-events-and-no-it--2"],
  ["everyone-s-wrong-about-the-ferrari", "everyone-s-wrong-about-the-ferrari"],
  ["fighting-for-a-future-ready-adept-profession", "fighting-for-a-future-ready-adept-profession"],
  ["five-new-bim-tools-that-do-your-team-s-work-for-them", "five-new-bim-tools-that-do-your-team-s-work-for-them"],
  ["four-legacy-tools-one-ai-stack-here-s-what-changed", "four-legacy-tools-one-ai-stack-here-s-what-changed"],
  ["here-are-my-top-10-ways-to-reduce-your-reliance-on-revit", "here-are-my-top-10-ways-to-reduce-your-reliance-on-revit"],
  ["hot-take-ai-isn-t-suddenly-arriving-in-aec-we-ve-been-preparing-for-it-for-20-years", "hot-take-ai-isn-t-suddenly-arriving-in-aec-we-ve-been-preparing-for-it-for-20-ye"],
  ["how-a-free-sketchup-download-became-a-50-000-habit", "how-a-free-sketchup-download-became-a-50-000-habit"],
  ["how-do-architects-engineers-and-designers-stop-ai-overwhelm", "how-do-architects-engineers-and-designers-stop-ai-overwhelm"],
  ["how-do-we-make-sense-of-all-the-new-software-for-aec-i-spent-two-days-at-nxtbld-2026-mapping-every-e", "how-do-we-make-sense-of-all-the-new-software-for-aec-i-spent-two-days-at-nxtbld-"],
  ["how-to-use-linkedin-to-build-your-personal-brand-c77f", "how-to-use-linkedin-to-build-your-personal-brand-c77f"],
  ["i-asked-five-software-vendors-what-a-practice-needs-none-of-them-said-software", "i-asked-five-software-vendors-what-a-practice-needs-none-of-them-said-software"],
  ["i-didn-t-follow-a-perfect-career-plan-i-followed-the-problems-no-one-else-wanted-to-solve", "i-didn-t-follow-a-perfect-career-plan-i-followed-the-problems-no-one-else-wanted"],
  ["if-i-started-an-architecture-practice-today-here-s-the-ai-tech-stack-i-would-use", "if-i-started-an-architecture-practice-today-here-s-the-ai-tech-stack-i-would-use"],
  ["if-you-re-still-calling-this-role-bim-manager-you-may-be-underestimating-its-impact-on-your-practice", "if-you-re-still-calling-this-role-bim-manager-you-may-be-underestimating-its-imp"],
  ["if-you-re-still-calling-this-role-bim-manager-you-may-be-underestimating-its-impact-on-your-practice-5534", "if-you-re-still-calling-this-role-bim-manager-you-may-be-underestimating-its-imp-2"],
  ["most-architecture-directors-think-their-practice-is-behind-in-ai-most-firms-aren-t-behind-on-tools-t", "most-architecture-directors-think-their-practice-is-behind-in-ai-most-firms-aren"],
  ["most-architecture-directors-think-their-practice-is-behind-in-ai-they-aren-t-they-re-behind-on-strat", "most-architecture-directors-think-their-practice-is-behind-in-ai-they-aren-t-the"],
  ["most-architecture-firms-using-ai-right-now-are-doing-theatre-not-transformation", "most-architecture-firms-using-ai-right-now-are-doing-theatre-not-transformation"],
  ["my-2025-ai-tech-stack-for-architects-and-1-600-contech-tools-you-can-explore", "my-2025-ai-tech-stack-for-architects-and-1-600-contech-tools-you-can-explore"],
  ["my-retrofit-stack-the-bottleneck-that-isn-t-your-tools", "my-retrofit-stack-the-bottleneck-that-isn-t-your-tools"],
  ["reminder-supercharging-early-stage-feasibility-designs-this-wednesday", "reminder-supercharging-early-stage-feasibility-designs-this-wednesday"],
  ["revit-is-not-an-early-stage-design-tool-most-practices-use-it-as-one-anyway", "revit-is-not-an-early-stage-design-tool-most-practices-use-it-as-one-anyway"],
  ["should-we-cap-architects-the-debate-everyone-missed", "should-we-cap-architects-the-debate-everyone-missed"],
  ["special-edition-atn-summit-what-is-actually-changing-in-architecture", "special-edition-atn-summit-what-is-actually-changing-in-architecture"],
  ["special-issue-the-knowledge-cliff-why-architecture-companies-are-losing-expertise-and-what-the-most", "special-issue-the-knowledge-cliff-why-architecture-companies-are-losing-expertis"],
  ["ten-years-of-nxt-bld-and-the-industry-still-has-a-lot-to-prove", "ten-years-of-nxt-bld-and-the-industry-still-has-a-lot-to-prove"],
  ["the-7-ai-rendering-tools-i-d-actually-pay-for", "the-7-ai-rendering-tools-i-d-actually-pay-for"],
  ["the-7-ai-rendering-tools-i-d-actually-pay-for-c744", "the-7-ai-rendering-tools-i-d-actually-pay-for-c744"],
  ["the-architect-s-data-gap-is-the-ai-gap", "the-architect-s-data-gap-is-the-ai-gap"],
  ["the-architect-s-digital-toolbox-20-categories-8-work-stages-the-gaps-exposed", "the-architect-s-digital-toolbox-20-categories-8-work-stages-the-gaps-exposed"],
  ["the-architects-who-built-their-own-tools", "the-architects-who-built-their-own-tools"],
  ["the-bim-2-0-architect-s-report-black-friday-special-49-for-2-weeks-only", "the-bim-2-0-architect-s-report-black-friday-special-49-for-2-weeks-only"],
  ["the-death-of-the-architect-and-what-comes-next-the-juniors-go-first", "the-death-of-the-architect-and-what-comes-next-the-juniors-go-first"],
  ["the-hardest-part-of-a-digital-twin-is-not-the-software", "the-hardest-part-of-a-digital-twin-is-not-the-software"],
  ["the-prediction-i-got-wrong-this-year", "the-prediction-i-got-wrong-this-year"],
  ["too-many-great-aec-software-fail-because-architects-were-never-in-the-room-so-i-m-building-the-room", "too-many-great-aec-software-fail-because-architects-were-never-in-the-room-so-i-"],
  ["too-many-great-aec-software-fail-because-architects-were-never-in-the-room-so-i-m-building-the-room-", "too-many-great-aec-software-fail-because-architects-were-never-in-the-room-so-i--2"],
  ["top-5-signs-your-company-needs-a-growth-ready-tech-plan", "top-5-signs-your-company-needs-a-growth-ready-tech-plan"],
  ["uk-architects-are-opting-out-and-it-s-costing-them", "uk-architects-are-opting-out-and-it-s-costing-them"],
  ["what-s-the-fastest-growing-career-path-for-architects-hint-it-s-not-associate", "what-s-the-fastest-growing-career-path-for-architects-hint-it-s-not-associate"],
  ["what-you-need-to-know-heres-what-planned-for-september", "what-you-need-to-know-heres-what-planned-for-september"],
  ["where-this-newsletter-is-heading-and-proof-it-works", "where-this-newsletter-is-heading-and-proof-it-works"],
  ["why-architects-feel-overwhelmed-by-software", "why-architects-feel-overwhelmed-by-software"],
  ["why-time-saving-software-keeps-making-architecture-harder", "why-time-saving-software-keeps-making-architecture-harder"],
  ["yesterday-i-discovered-something-new-about-ai-adoption-in-architecture", "yesterday-i-discovered-something-new-about-ai-adoption-in-architecture"],
  ["you-can-probably-name-6-of-these-16-software-categories", "you-can-probably-name-6-of-these-16-software-categories"],
  ["you-don-t-control-your-software-cost-they-do", "you-don-t-control-your-software-cost-they-do"],
  ["your-client-can-now-check-your-drawings-with-ai-have-you-checked-them-first", "your-client-can-now-check-your-drawings-with-ai-have-you-checked-them-first"],
  ["your-technology-strategy-didn-t-get-designed-it-accumulated", "your-technology-strategy-didn-t-get-designed-it-accumulated"],
];
const LEGACY_PAGES: [string, string][] = [
  ['/addd-privacy-policy', '/privacy-policy'],
  ['/terms-and-conditions', '/terms'],
  ['/adddvisory', '/advisory'],
  ['/services', '/'],
  ['/resources', '/reports'],
  ['/archive', '/newsletter'],
  ['/subscribe', '/newsletter'],
  ['/upgrade', '/newsletter'],
  ['/recommendations', '/newsletter'],
  ['/tags', '/newsletter'],
  ['/t/:tag', '/newsletter'],
  ['/authors', '/about'],
  ['/authors/:author', '/about'],
  ['/products/gd', '/reports/the-ultimate-bim-2-0-report'],
  ['/products/addd-workshop', '/workshops-audits'],
  ['/products/techblueprint', '/technology-blueprint'],
  // The old WordPress site's addresses that beehiiv's automation emails still
  // link to (checked 7 Dec 2026), and its terms. The rest of its shop
  // (/product/, /product-tag/, /market/...) has no page here and stays a 404;
  // the issues' own links to it are taken off where they are shown
  // (src/newsletter/beehiiv.ts, repair: keep its list in step with these).
  ['/gd-report', '/reports/the-ultimate-bim-2-0-report'],
  ['/gd-report-taster', '/reports/the-ultimate-bim-2-0-report'],
  ['/product/gd-report', '/reports/the-ultimate-bim-2-0-report'],
  ['/product/gd-report-taster', '/reports/the-ultimate-bim-2-0-report'],
  ['/product/optimising-early-stage-design-workflows-for-architects-the-ultimate-generative-design-report-taster', '/reports/the-ultimate-bim-2-0-report'],
  ['/product/spacio', '/reports/the-ultimate-bim-2-0-report'],
  ['/product/visoid', '/reports/the-ultimate-bim-2-0-report'],
  ['/services-architects', '/technology-blueprint'],
  ['/tcs', '/terms'],
  // Found by the crawl of 7 Dec 2026: the report's short address, which eight
  // issues link to; beehiiv's sign-in; the old blog's categories, still
  // visited, and its about page (Search Console's 404s)
  ['/gd', '/reports/the-ultimate-bim-2-0-report'],
  ['/login', '/newsletter'],
  ['/category/:slug*', '/newsletter'],
  ['/about-2', '/about'],
];
const legacy = [
  ...LEGACY_ISSUES.map(([from, to]) => ({ source: `/p/${from}`, destination: `/newsletter/${to}`, permanent: true })),
  // an issue the list doesn't name: the newsletter's page
  { source: '/p/:slug*', destination: '/newsletter', permanent: true },
  ...LEGACY_PAGES.map(([source, destination]) => ({ source, destination, permanent: true })),
];

export const config: VercelConfig = {
  framework: 'astro',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  // Every push is built, staging included (25 Nov 2026, at the user's word):
  // until then commits that changed only the Studio skipped staging's build
  // (scripts/vercel-ignore.sh), and Vercel lists a skipped deployment as
  // "Canceled", which hid staging from the project's Active Branches. The
  // cost is one more build per CMS release, well inside the Hobby plan's limit.
  // Claude's working branches (claude/...) are never built (29 Nov 2026, at
  // the user's word): work reaches Vercel only when merged into staging or
  // main. Exit 0 skips the build, anything else builds.
  ignoreCommand: 'case "$VERCEL_GIT_COMMIT_REF" in claude/*) exit 0;; esac; exit 1',

  // One address per page (7 Dec 2026): /about/ is sent to /about (308), so a
  // trailing slash never serves a second copy of a page, and old links
  // written with one (/archive/, /product/gd-report/) reach the redirects
  // below, which match the address without it.
  trailingSlash: false,

  // Clean addresses (/about, not /about.html), since 9 Nov 2026. Production is
  // built as files (about.html, astro.config.mjs): Vercel serves each at its
  // clean address and sends the old .html address there (308), so links
  // shared before still work. Staging renders on request, where Astro's
  // routes are already clean: the old .html addresses are sent on to them
  // the same way (src/middleware.ts still answers one that reaches it, as in
  // development). A review round is served like production; Final Design V1,
  // frozen with its own copy of this file from before, keeps its .html ones.
  ...(staging
    ? {
        redirects: [
          ...legacy,
          { source: '/index.html', destination: '/', permanent: true },
          { source: '/:path*.html', destination: '/:path*', permanent: true },
        ],
      }
    : { cleanUrls: true, redirects: legacy }),
  headers: [
    // Every response (7 Dec 2026, the live-site audit): a browser never
    // guesses a file's type, and other sites are told only the origin a
    // visitor came from. No frame rule here: the Studio's Visual editor
    // shows staging in a frame.
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
    // Caching (2026-11-29, the performance audit). The bundled styles and
    // scripts are named by their content (/_astro/name.<hash>.js), so a
    // browser keeps them for good: a change is a new name. The library
    // (/assets/: pictures, logos, icons, the fonts) keeps its names, so it
    // is kept a day, then checked again in the background for a week.
    {
      source: '/_astro/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    },
    {
      source: '/assets/(.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
    },
    // The build stamp (astro.config.mjs): read by the Studio, on another
    // origin, and never from a cache, so it always says when the site was
    // last built
    {
      source: '/build.json',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Cache-Control', value: 'no-store' },
      ],
    },
    // The newsletter's issues as data (src/pages/newsletter.json.ts): read by
    // the Studio's Newsletter collection, on another origin. Public: the
    // same issues the site's pages show
    {
      source: '/newsletter.json',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
      ],
    },
    // Staging and the review rounds are never indexed. Every response says so,
    // files and images too, on any domain (Vercel's own preview header is
    // missing on a custom one). The pages say it again themselves
    // (BaseLayout.astro's robots meta; src/middleware.ts on staging).
    ...(preview ? [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }] : []),
  ],
  // The newsletter (2026-11-16): the production site rebuilt once a day
  // (api/beehiiv.js), besides beehiiv's webhook, so a missed one (or a
  // plan read through RSS, without webhooks) still reaches the site within
  // a day. Vercel runs crons on production only; the Hobby plan allows one
  // a day, at some point in its hour.
  crons: [{ path: '/api/beehiiv', schedule: '0 6 * * *' }],
  // A sign-up waits on Sanity (a report's automation) and then beehiiv,
  // twice for a report: given room to finish rather than being cut off
  // after the subscription was made (2026-11-30). The forms give up at
  // the same 30s (src/scripts/signup-forms.js).
  functions: { 'api/subscribe.js': { maxDuration: 30 }, 'api/enquiry.js': { maxDuration: 30 } },
};
