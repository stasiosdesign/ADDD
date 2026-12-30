# ADDD Website: instructions for Claude

The ADDD marketing site (Astro 7, repository root) and its Sanity Studio
(`studio/`). No UI framework: Astro components, plain CSS, plain JavaScript on
GSAP, Barba and Lenis. Universal rules (naming, assets, git, safety): the
workspace `CLAUDE.md`. The README has the page table, structure, class-name
conventions and the CMS: read it before editing.

## Branches and deployments

- `main` is **production**: every push deploys the public site
  (https://addd-io.vercel.app until a domain is connected).
  Keep it production-ready at all times.
- `staging` is the permanent **staging** branch: every push updates the
  stable staging URL (https://addd-staging.vercel.app). It
  is not a feature branch; never delete it.
- `review/<round>` branches are Site Review rounds: frozen copies of the
  site, code and content (README, "Site Review rounds"). Cut one only with
  `npm run review:round -- <round>` when the user asks for a new round; never
  commit to, merge, rebase or delete one. They are the one exception to "no
  new long-lived branches" below.

## How to work

1. Work locally first (`npm run dev` on 4321, `npm run studio` on 3333). Do
   not commit or push after each change.
2. When the user asks for an online preview, commit and push to `staging`.
3. Never push unfinished work to `main`.
4. Merge `staging` into `main` (and push) only when the user explicitly
   approves a production deployment. Run `npm run build` and `npm run check`
   first; afterwards confirm the Vercel status on the commit.
5. After a production merge, bring `staging` level with `main` so the
   branches don't drift apart.
6. No force-pushes, history rewrites or new long-lived branches.

## Commands

`npm run dev` (4321; staging's behaviour: renders on request from the
staging dataset), `npm run build` (the static production build), `npm run
preview`, `npm run check` (types for the site, then the Studio's checks),
`npm run studio` (the Studio on 3333), `npm run studio:deploy`. Needs Node
22.12+. Node on this computer: the workspace `CLAUDE.md`, "This computer".

## Layout

- `src/pages/*.astro`: one per page, at a clean address (`/about`, since 9
  Nov 2026). `build.format: "file"` builds `about.html`, which Vercel serves
  at `/about` (`vercel.ts`, `cleanUrls`) and to which it sends old `.html`
  links. Link with clean, root-relative addresses (`/about`), never `.html`.
  `src/pages/reports/[slug].astro` and `src/pages/newsletter/[slug].astro`
  are one page per report and newsletter issue in Sanity.
- `src/layouts/BaseLayout.astro` the shared shell; `src/components/`,
  `src/styles/`, `src/scripts/`: `site.js` owns the arrival, the wipe and
  the Barba lifecycle (the registry of page components); around it
  `gsap-setup.js`, `scroll.js` (Lenis, and how ScrollTrigger follows it),
  `page.js` (motion preference, cleanups, `pageShown()`), `nav.js`, and
  one module per component. A new component is a module exporting a
  mount/init function, listed in `PAGE_COMPONENTS` with its selector.
- Links in the shared shell (the nav, the footer, the closing call to
  action, the sliders) are root-relative (`/about`, `/assets/...`), so
  they work one folder deep on the report and issue pages too.
- `src/sanity/`: the site's side of the CMS (below).
- `webflow-billing-toggle/`: tracked, standalone Webflow embed snippets with
  their own docs. Not part of the Astro build. Do not touch unless asked.

## Performance

The README's "Performance" section has the rules every effect keeps to
(measured 2026-10-14): scroll-linked work is transforms and opacity,
measured on refresh and never per frame; one scroll pipeline (`scroll.js`),
nothing else on the browser's `scroll` event; a canvas sized once, drawn
only where it changed and only on screen, repeated strokes from an atlas;
no `:has()` on `:root` or `body`; every loop gated on being on screen and
undone with `registerPageCleanup`. Measure before and after any change to
an animation, in real rendered frames (the README says how); do not add a
scroll-linked effect that reads layout per frame.

## Assets

- **Library: `public/assets/`**, served at `/assets/...`: `images/`
  (photography), `logos/` (client logos in `Black/`, `White/` PNG and
  `SVGs/`, plus the ADDD `logo.svg` at the top level, which is the favicon),
  `icons/` (UI/social SVGs). Keep these existing names and folder cases
  (pages and CSS reference them). Pictures an editor sets are uploaded in
  the Studio, not added to `public/`.
- **New files: `source-assets/`** (git-ignored). New files follow the
  workspace naming rule.
- After moving or renaming assets, build and check every referenced file
  still exists in `dist/`.
- **Pictures on the pages (since 30 Nov 2026):** every `<img>` goes through
  `components/Img.astro` with `sized(src, "<placement>")`
  (`src/images/responsive.ts`): copies at the right widths from Sanity's CDN,
  the library's AVIF copies, or beehiiv's CDN. Each placement's sizes are in
  `src/images/slots.ts`, measured by `scripts/images/audit.mjs`; the Studio's
  image guidance reads the same table (`studio/project.ts`, `images`). A new
  picture on a page gets a placement there; a layout change that moves a
  picture's box means re-running the audit and updating its placement.
  After adding a raster to `public/assets/`, run
  `node scripts/images/library.mjs` (its copies in `public/assets/sizes/`,
  listed in `src/images/library.json`); `npm run check` says when one is
  missing. README, "Images".

## Rules that protect production

- Never commit secrets. Real values live in Vercel's environment variables
  and in git-ignored `.env*.local` files (`.env.example` lists them). Nothing
  secret gets a `PUBLIC_` or `SANITY_STUDIO_` prefix.
- Keep the two datasets apart: production is built from the `production`
  dataset only. The read token, the draft-mode routes, the publishing route
  and the visual-editing code exist only off production (`__DEPLOYMENT__`,
  see `astro.config.mjs`).
- Staging must never be indexable: keep its noindex header and meta.
- The user keeps uncommitted design work here. Never revert or stage files
  you did not change.

## The CMS

The Studio is the shared CMS package `@stasiosdesign/sanity-cms` (private,
GitHub Packages; source in the `sanity-cms` repository, checked out on the
development computer at `1 - HQ/shared-sanity-cms` in the workspace folder,
with its own CLAUDE.md) set up for this website. This repository lives in
its client folder, `ADDD/addd-website`; shared changes are never made from
here. Tomrow Studios (`../../Tomrowstudios/tomrowstudios-website`) is the
reference implementation this one follows. Before writing any Studio
code, decide whether it's for every Studio or only this one, using the
workspace `CLAUDE.md` ("Every Studio, or only this one? Claude decides"), and
say the decision in one line. Dashboard behaviour wanted only here goes in
the package as an option that is off by default, switched on in
`studio/project.ts`.

| Kind of change | Where |
| --- | --- |
| How every Studio looks or works: navigation, layout, the Content tool, the Visual editor's controls, editors, publishing UI and logic, the theme | the shared package, developed in the stasiosdesign.com Studio, released, then updated here. Never in this repository. |
| This site's content model: pages, sections, fields, references | `studio/schemaTypes/` (`pages/` one file per page, `objects/blocks.ts` the repeatable blocks, `documents/` the collections and clients, `shared/fields.ts` the helpers) |
| This site's Studio setup: pages, collections, routes, brand, Visual editor locations, publishing wording | `studio/project.ts` |
| A bespoke editor only this site needs | `studio/components/`, used from the schema |
| A form for this client to fill in (only when the user asks for one) | `studio/forms/`, one file each, listed in its `index.ts` and switched on in `project.ts` (`clientForms`). The first ones are the project's Google Forms, moved with their answers on 30 Dec 2026. This repository is public: nothing confidential in a form, and never a client's answers in a file. A shared form's ids never change |
| The site's side of publishing and preview: the route, draft mode, the preview script, the readers | `src/sanity/` (the contract: the package's README, "What a website must provide") |

- Sanity project `xqa8b0u9`, two datasets: `staging` (the Studio edits it;
  the staging site and the Visual editor read it) and `production` (the live
  site alone reads it; only `/sanity/publish` writes it, with
  `SANITY_API_WRITE_TOKEN`, after checking the caller's Studio session, and
  then calls `VERCEL_DEPLOY_HOOK_URL` to rebuild `main`).
- **No Astro route under `/api/`.** On Vercel the root `api/` folder (the
  newsletter function, `api/beehiiv.js`) owns every `/api/` address, so an
  Astro route there is a 404 on staging. The Studio's routes are
  `/sanity/draft-mode/*` and `/sanity/publish` (`studio/project.ts`); the
  1.15 Visual editor 404'd at the old `/api/` ones on 17 Nov 2026.
- Every page document is a singleton whose `_id` is its type
  (`homePage`, `workshopPage`…). Every page in `src/pages` reads its document
  with `reader()` (`src/sanity/content.ts`) and falls back, field by field,
  to the page's own words in `src/sanity/defaults/<page>.ts`. Keep those
  defaults exactly as the page's text. `npm run seed` in `studio/` writes
  them to `staging`, filling only the fields a document leaves empty (never
  over one it has; `-- --dry` says what it would write). A new field: add it
  to the schema and the defaults, bind its element, then run the seed.
- **Every field is in the Studio (since 16 Nov 2026, at the user's word):**
  the site was detached for part of that day (`DETACHED` in
  `src/sanity/content.ts`, the staging dataset emptied; backup:
  `source-assets/sanity-backups/staging-2026-11-16.tar.gz`), then relinked
  with every word, picture and link of every page in its document: the
  navigation, the newsletter signup, the footer and the free call's booking
  (the Home page document, `studio/schemaTypes/pages/site-wide.ts`, read
  once per request by `siteDocument()`), the tech stacks with their stages
  (`stackDiagnosticPage.stacks.items`, `src/sanity/tech-stacks.ts`), each
  page's title and search summary (`seo`), the folders, timelines, forms
  and their messages. What stays in the code: layout and design, the
  drawings and animations, icons, and generated text (numbers, the year).
  The newsletter's issues come from beehiiv, not Sanity. The defaults were
  written back into the staging dataset with `npm run seed`; production
  was left as it was (Publish Site writes it).
- The words live in the Studio: a page shows its document's text, and a
  default only where the field is empty. So a copy change made in the code
  (a default) does not show on the site until the Studio's field says it
  too. From 10 Oct to 9 Nov 2026 the pages were detached (`DETACHED` in
  `src/sanity/content.ts`) while copy was written in the code; the Page
  editor then painted the Studio's stale words over the pages and edits
  there reached nothing. Never detach again without saying so to the user,
  and after any copy change in the defaults, write it into both datasets
  (staging, then Publish Site) and check the Page editor shows it.
- Binding a new element: give it `data-page-field="section.field"` inside
  the Barba container (which names the page's document); a list of blocks
  gets `data-page-list` / `data-page-item` / `data-page-item-field`; a
  background slot `data-page-bg`. Add the field to the schema and its
  current text to the defaults. Then rebuild and confirm the page is
  unchanged.
- **Anything that repeats is selected as one block** (since 17 Nov 2026,
  at the user's word; `src/sanity/live-preview.ts`): a list, and every field
  of a list's entries (`tabs.2.title`), is outlined at the element holding
  all of them, and opens the whole list in the Studio's panel; single fields
  stay selectable alone. `data-page-block="section.field"` makes an element
  one block by name. List fields say how they're used (`withHow` in
  `studio/schemaTypes/shared/fields.ts`).
- **Timelines are one field each** (`timelineField`: stages with a title, a
  length drawn to scale, an optional start, timing words and points),
  laid out by `src/sanity/timeline.ts` for the page and the live preview.
  The old split lists (`steps`, `details`, `stageItems`, `tiles`, `phases`)
  stay hidden in the schema for the code on `main`.
- **A field the site stops reading** (the audit of 29 Nov 2026): wrap it in
  `retired()` (`studio/schemaTypes/shared/fields.ts`), which hides it and keeps
  its words in the datasets; deleting it from the schema would show them as
  unknown fields. Delete a field outright only when no document in either
  dataset holds it, and take its words out of the defaults. A shared block
  (card, step, price card) shows in each list only the parts the page draws:
  `OMITS` in `studio/schemaTypes/objects/blocks.ts`, by page and list.
- **The featured report** (30 Nov 2026): a report's "Featured report"
  switch (`featured`, `studio/components/FeaturedReportInput.tsx`) puts it
  in the Resources menu (`Nav.astro`, `FEATURED_REPORT_QUERY`); switching
  one on switches it off on the report featured before. None featured: the
  newest report. The menu tile's label and link text stay the Home page
  document's (`nav.reportTile`).
- **Lists and their counts** (29 Nov 2026): a list the page lays out
  for a range of blocks says so and is held to it with `counted()` (the
  problem-card strips 2–4, the gains rows 3–4); the layout adapts to the
  count in CSS (`:has(> :nth-child(n))`), never by a block's place. A
  list whose blocks are paired by position with a drawing or a paper
  (folders and their papers, the bento, the Blueprint's cards, the cycle's
  parts) is `placed()`: changed in place, never added, removed or moved.
  Never pair a block with anything by its index in new code: give the
  block the field (as cards' own `href`, `LINKED` in `blocks.ts`). The
  closing CTA sets out one place per software mark, 6 to 8
  (`ClosingCta.astro`, `PLACES`); more marks take turns.
- `studio/package.json` pins an exact release. A CMS release updates this
  Studio by itself: `.github/workflows/studio-update.yml` (started by the
  package's release, or by hand from the Actions tab) installs the version
  on `main`, runs the checks, merges `main` into `staging`, deploys the
  hosted Studio from `staging`, then pushes both. The user chose this
  (2026-10-09): releasing is the approval. It needs the `SANITY_AUTH_TOKEN`
  secret (a deploy token for this site's Sanity project, the user's to
  create). Dependabot pull requests stay as a fallback. Read the package's CHANGELOG.md for
  what a version asks of the site.
- A change that needs both sides: the shared part in the shared package;
  run this Studio on it with `npm run dev:linked` in `studio/`; commit this
  site's part once a release with the shared part is installed here.
- Use only the package's entry points (`@stasiosdesign/sanity-cms`,
  `/protocol`, `/cli`); ESLint refuses deep imports. Never copy package code
  into this repository.
- The hosted Studio (https://addd.sanity.studio) serves both environments
  and is always the `staging` branch's Studio, as pushed to GitHub, on the
  latest CMS release (workspace `CLAUDE.md`, "How changes reach the hosted
  Studios"). After a schema or Studio change: commit, push `staging`, then
  `npm run studio:deploy`. Its check (`studio/scripts/check-deploy.mjs`)
  refuses another branch, an out-of-date folder, uncommitted Studio changes
  or an old CMS, and says what to do. Never run `npx sanity deploy`: on 10
  Oct 2026 a deploy from this folder, two updates behind, rolled the hosted
  Studio back from 1.5.0 to 1.3.0. Keep schema changes backward-compatible
  with the code on `main` (they share one dataset).
- Sanity is pinned (`autoUpdates: false` in `studio/sanity.cli.ts`):
  upgrades start in the package and the stasiosdesign.com Studio.
- Dataset writes from here may be blocked by auto mode; `npm run seed` is
  then for the user to run. Never print tokens, the deploy hook URL or the
  Vercel bypass secret.

## beehiiv (since 19 Nov 2026)

The client's beehiiv account (4,000+ subscribers) is never changed from
here: no newsletters, automations, subscribers or settings, and no test
that writes to it (the user's rule, 19 Nov 2026). Read it only, through the
site's server; test writes with stand-ins (`test/subscribe.test.mjs`).

- **Issues:** `src/newsletter/beehiiv.ts` reads beehiiv's API (key and
  publication in Vercel, Production and Preview). The live site is rebuilt
  by beehiiv's webhook (post.sent, post.updated) and a daily cron, both to
  `api/beehiiv.js`. Without the keys (a local copy), or when beehiiv
  fails or answers with no posts, the pages read the live site's
  `/newsletter.json` (since 30 Nov 2026); a page on request that gets nothing
  says so (`archive.unavailable`) rather than erroring. `/newsletter.json`
  also feeds the Studio's Newsletter collection. No copy of the archive is
  shown any more.
- **Automations:** a report's `access.beehiivAutomation` ({id, name}) is
  picked in the Studio from beehiiv's live list
  (`studio/components/BeehiivAutomationInput.tsx`, through the staging route
  `/sanity/beehiiv/automations`, which checks the editor's Sanity session).
- **Sign-ups:** `api/subscribe.js`, for the footer's and menu's newsletter
  forms and a report's own form (a report with an automation chosen; others
  keep their embedded beehiiv or HubSpot form). It writes to beehiiv only
  while `BEEHIIV_SIGNUPS=on` in Vercel (on since 19 Nov 2026, at the user's
  word); deleting that switches every sign-up off. Report access never needs
  newsletter consent: the tick box decides that.
