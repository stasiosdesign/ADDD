import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {defineLocations} from 'sanity/presentation'
import {vercelProtectionBypassTool} from '@sanity/vercel-protection-bypass'
import type {CmsProjectConfig} from '@stasiosdesign/sanity-cms'
import {StudioIcon} from './components/StudioIcon'
import {FORMS} from './forms'
import {PAGES, schemaTypes} from './schemaTypes'
import {SLOTS} from '../src/images/slots'

/* Everything the CMS package (@stasiosdesign/sanity-cms) needs to know about
   the ADDD website: its Sanity project, its brand, its two sites, its content
   model, and how the Studio's Visual editor and publishing reach it. The
   package builds the Studio from this (sanity.config.ts); nothing in the
   package knows about this site otherwise. */

// The site the Visual editor (Sanity's Presentation tool) shows, never
// production: staging from the hosted Studio (.env.production beside this
// file), your own dev server from `npm run studio` (.env.development). It
// opens the site through its draft-mode route with a short-lived secret, so
// the site renders drafts on the server (src/sanity/draft-mode/), and the
// click-to-edit layer keeps them live as they are typed
// (src/sanity/live-preview.ts). The same address the publishing control
// sends its actions to (src/sanity/publish/). See the README, "Addresses".
const PREVIEW_ORIGIN = process.env.SANITY_STUDIO_PREVIEW_ORIGIN ?? ''

// The live site: the publishing menu's links and the build stamp it watches
// (/build.json, written by every production build, astro.config.mjs)
const LIVE_ORIGIN = process.env.SANITY_STUDIO_PRODUCTION_ORIGIN ?? ''

type ImageFields = NonNullable<NonNullable<CmsProjectConfig['images']>['fields']>

/** Each Studio field's use: its placements' kind and largest sizes */
function imageFields(): ImageFields {
  const fields: ImageFields = {}
  for (const slot of Object.values(SLOTS)) {
    for (const key of 'fields' in slot ? slot.fields : []) {
      const known = fields[key]
      fields[key] = {
        kind: known?.kind ?? slot.kind,
        width: Math.max(known?.width ?? 0, slot.width),
        phone: Math.max(known?.phone ?? 0, slot.phone),
        ...('aspect' in slot ? {aspect: slot.aspect} : known?.aspect ? {aspect: known.aspect} : {}),
      }
    }
  }
  return fields
}

export const project: CmsProjectConfig = {
  projectId: 'xqa8b0u9',
  // The dataset the Studio edits. The live site reads `production`, which
  // only Publish Live writes to (src/sanity/publish/).
  dataset: 'staging',

  brand: {
    title: 'ADDD',
    // The ADDD mark, wherever Sanity shows the Studio's icon
    icon: StudioIcon,
    // The website's Adobe Fonts kit, the one src/layouts/BaseLayout.astro loads
    font: {family: '"parabolica", "Helvetica Neue", Helvetica, Arial, sans-serif', stylesheet: 'https://use.typekit.net/lzu8hkz.css'},
    // The site's red (--c-red in src/styles/styles.css)
    accent: {base: '#c40000', hover: '#d81a1a', pressed: '#a50000'},
  },

  sites: {preview: PREVIEW_ORIGIN, live: LIVE_ORIGIN},

  // Site Review's folders, one per review round: a frozen copy of the site,
  // code and content, on its own branch (review/<round>, cut from staging by
  // `npm run review:round`; README, "Site Review rounds"), so a round never
  // changes once its comments are made. Final Design V1 keeps the id
  // "final-design" its comments were made under (on staging, before rounds
  // were frozen); every later round gets an id of its own, never changed.
  // The Page editor always shows staging, the latest version.
  review: {
    versions: [
      // the latest round first (2026-11-17, at the user's word). It replaces
      // the round cut earlier that day (review/final-design-2026-11-17,
      // id final-design-2026-11-17), which GitHub's "Freeze review rounds"
      // rule keeps but nothing points to any more: this round took its
      // address, and its comments were removed, so this one starts fresh.
      {
        id: 'final-design-2026-11-17-v2',
        title: 'Final Design, 17 November',
        date: '2026-11-17',
        url: 'https://addd-final-design-2026-11-17.vercel.app',
        branch: 'review/final-design-2026-11-17-v2',
      },
      {
        // renamed from "Final Design V1" (2026-11-17); its id never changes
        id: 'final-design',
        title: 'Final Design, 9 November',
        date: '2026-11-09',
        url: 'https://addd-final-design-v1.vercel.app',
        branch: 'review/final-design-v1',
      },
    ],
    // The designer's notes in code (src/sanity/review-notes.ts, author
    // "stas") are shown as Stas's own Sanity account: his name and picture,
    // and replies to them in his inbox. The comments as kept are unchanged.
    authors: {stas: 'pd3Yhpnkn'},
  },

  publishing: {
    // The route is src/sanity/publish/, at /sanity/publish (not the default
    // /api/publish: on Vercel the root api/ folder, the newsletter function,
    // owns every /api/ address, 17 Nov 2026), on the datasets staging and
    // production (the defaults). A live publish that doesn't rebuild the
    // site points to the deploy hook in the README.
    route: '/sanity/publish',
    rebuildHelp: 'check VERCEL_DEPLOY_HOOK_URL in the Vercel project’s Preview environment variables (README)',
  },

  // Content's Analytics section (CMS 1.23, 7 Dec 2026, at the user's word):
  // the live site's visitors from Vercel Web Analytics (free on Hobby: 30
  // days kept, no UTM breakdowns), read through the staging site's
  // src/sanity/analytics.ts, which holds the Vercel token
  analytics: {
    route: '/sanity/analytics',
    dashboard: {label: 'Open in Vercel', href: 'https://vercel.com/stasiosdesign/addd/analytics'},
  },

  // Content's Submissions section (CMS 1.24, 7 Dec 2026, at the user's word):
  // the enquiry forms' submissions from Formspark, read through the staging
  // site's src/sanity/submissions.ts, which holds the Formspark key (Formspark
  // reads submissions only for an upgraded workspace)
  submissions: {
    route: '/sanity/submissions',
    dashboard: {label: 'Open in Formspark', href: 'https://dashboard.formspark.io/workspaces/p3fY2i2lD/forms/5mH7W2tJ4/submissions'},
  },

  // The forms ADDD fills in, in Collaboration (forms/, one file each, 30 Dec
  // 2026): the project's Google Forms, moved here with their answers. No
  // `notify`: submitting one emails nobody; the Studio says so instead.
  clientForms: {
    forms: FORMS,
    // Who asks the questions and reads everyone's answers: Stas. Anyone else
    // sees only what they filled in themselves.
    team: ['pd3Yhpnkn'],
  },

  schema: {
    types: schemaTypes,
    // Clients are edited from the Home page's logo strip, never made from the menu
    hiddenFromNew: ['client'],
  },

  // The static pages (schemaTypes/index.ts): in the site's navigation order
  pages: PAGES,

  // The Page editor's list: its order, its names, and each page's card on the overview
  pageEditor: [
    {type: 'homePage', title: 'Home', description: 'Opening, logo strip, approach, how we work, what costs you time, services, testimonials, credentials, questions and answers, and reports & guides. Also what every page shares: the closing section, navigation, newsletter signup, footer and free call booking.'},
    {type: 'workshopPage', title: 'Workflow Workshop', description: 'Opening, problems, inside the Workshop, the Workshop process, pricing, common questions and the closing section.'},
    {type: 'beforeRevitPage', title: 'Early Stage Design', description: 'Opening, the challenge, scope, method, output, why ADDD, investment, common questions and the closing section.'},
    {type: 'blueprintPage', title: 'Technology Blueprint', description: 'Opening, benefits, what we look at, delivery, the enquiry and common questions.'},
    {type: 'advisoryPage', title: 'Ongoing Advisory', description: 'Opening and statement, how it works, themes covered, impact, the comparison, pricing and common questions.'},
    {type: 'stackDiagnosticPage', title: 'Free Tech Stacks', description: 'Opening, the tech stacks and their stages, and the words of the list and sheet views.'},
    {type: 'licensingAuditPage', title: 'Software & Licensing Audit', description: 'Opening, the problem, what it looks at, what it gives you, who it’s for, why ADDD and common questions.'},
    {type: 'reportsPage', title: 'Reports & Guides', description: 'Opening and the list of reports, and the words every report’s page shares. The reports themselves are in the Reports collection.'},
    {type: 'newsletterPage', title: 'ADDDitive Newsletter', description: 'Opening and the list of issues. The issues come from beehiiv and appear by themselves: nothing to add here.'},
    {type: 'techFirmsPage', title: 'AEC Tech Partners', description: 'Opening, ways to work with ADDD, why ADDD, the episode format, partnership options and papers, process and independence, and its own closing section.'},
    {type: 'aboutPage', title: 'About', description: 'Opening, why we exist, what we do, and the founder.'},
    {type: 'contactPage', title: 'Contact', description: 'Contact details, Allister’s pass, and the enquiry form’s words and messages.'},
    {type: 'privacyPage', title: 'Privacy Policy', description: 'Heading, last updated date, and the policy itself, written as in a word processor.'},
    {type: 'termsPage', title: 'Terms & Conditions', description: 'Heading, last updated date, and the terms themselves, written as in a word processor.'},
    {type: 'independencePage', title: 'Independence Statement', description: 'Heading, last updated date, and the statement itself, written as in a word processor.'},
  ],

  // The CMS collections: Reports alone (2026-11-16, at the user's word).
  // The tech stacks are part of the Tech Stacks page (its Tech stacks
  // section, in the Page editor), and the newsletter's issues come from
  // beehiiv (src/newsletter/beehiiv.ts), never written here.
  collections: [
    {
      type: 'report',
      title: 'Reports',
      singular: 'report',
      nameField: 'title',
      orderField: 'publishedAt',
      // the Featured column first, so the report in the Resources menu is
      // seen at a glance (until an editor picks their own columns)
      columns: ['featured'],
      icon: DocumentTextIcon,
      description: 'Reports and guides: each one’s card on the Reports & Guides page and in the sliders, and its own page.',
      listedOn: 'reportsPage',
    },
  ],

  // The newsletter, listed with the collections so it can be found, but
  // made in beehiiv alone (2026-11-17, at the user's word): its page says
  // so, with beehiiv's logo; nothing is made here (externalCollections,
  // CMS 1.16)
  externalCollections: [
    {
      id: 'newsletter',
      title: 'Newsletter',
      description: 'ADDDitive’s issues, written and sent in beehiiv.',
      icon: EnvelopeIcon,
      service: 'beehiiv',
      logo: 'https://www.google.com/s2/favicons?domain=beehiiv.com&sz=128',
      message: 'The newsletter is written and sent in beehiiv. Every issue published to the web there appears on the website’s Newsletter page by itself, with a page of its own. Here they are shown, view only.',
      link: {label: 'Open beehiiv', href: 'https://app.beehiiv.com'},
      // Its issues, view only, as the live site shows them, from beehiiv
      // (2026-11-19): the site's /newsletter.json (src/pages/newsletter.json.ts),
      // rebuilt with the site whenever beehiiv sends or updates an issue.
      // Until 19 Nov 2026 a copy of the archive kept in the code.
      items: async () => {
        if (!LIVE_ORIGIN) throw new Error('The Studio doesn’t know the live site’s address (SANITY_STUDIO_PRODUCTION_ORIGIN).')
        const response = await fetch(new URL('/newsletter.json', LIVE_ORIGIN), {cache: 'no-store'})
        if (!response.ok) throw new Error(`The newsletter couldn’t be read from the website (${response.status}).`)
        const body = (await response.json()) as {
          items?: {id: string; title: string; subtitle?: string; date: string; readTime?: string; author?: string; status?: string; html?: string}[]
        }
        return (body.items ?? []).map((post) => ({
          id: post.id,
          title: post.title,
          subtitle: post.subtitle,
          date: post.date,
          readTime: post.readTime,
          author: post.author,
          status: post.status ?? 'Published',
          html: post.html ?? '',
        }))
      },
    },
  ],

  // The page each kind of CMS item shows on (a client shows in the home
  // page's logo strip)
  documentRoute(doc) {
    const slug = doc.slug?.current
    if (doc._type === 'report') return slug ? `/reports/${slug}` : null
    if (doc._type === 'client') return '/'
    return null
  },

  visualEditor: {
    // The draft-mode route (src/sanity/draft-mode/), outside /api/ for the same reason
    previewModeEnable: '/sanity/draft-mode/enable',
    // A report's own page opens the report beside the preview
    mainDocuments: [
      {route: '/reports/:slug', filter: `_type == "report" && slug.current == $slug`},
    ],
    locations: {
      report: defineLocations({
        select: {title: 'title', slug: 'slug.current'},
        resolve: (doc) => ({
          locations: [
            {title: doc?.title || 'Untitled', href: `/reports/${doc?.slug}`},
            {title: 'Reports & Guides', href: '/reports'},
          ],
        }),
      }),
      client: defineLocations({locations: [{title: 'Home (logo strip)', href: '/'}]}),
    },
  },

  // Image guidance (the CMS 1.22): what each image field's spot needs, from
  // the placements the site measured (src/images/slots.ts: the same sizes
  // the pages ask Sanity's CDN for). A field shown in more than one place
  // takes the most room of any.
  images: {fields: imageFields()},

  plugins: [
    // Staging sits behind Vercel Authentication. This tool stores Vercel's
    // "Protection Bypass for Automation" secret in the dataset (a private
    // document); the visual editor and the publishing route then add it to
    // the staging URLs they open. Hidden from the top bar, reached by its URL
    // alone: /vercel-protection-bypass.
    vercelProtectionBypassTool(),
  ],
}
