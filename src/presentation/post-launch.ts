/* TEMPORARY (2026-12-07, at the user's word): the post-launch call at
   /post-launch, a page to share on a call with Allister after addd.io moved
   to the new site. The same page as the backend guide (Guide.astro), with
   its own words.

   Fourth pass (the same day): in the four parts of the post-launch call
   agenda the user pasted: (1) the launch, what's new and a tour of the
   live site; (2) tracking and essentials, Analytics, Google, security and
   backups; (3) handover and training, the accounts, the dashboard,
   everyday tasks, enquiries; (4) support and next steps. The third pass's
   walkthrough (screenshots with numbered call-outs) is kept in it; the
   status report (figures, decisions) stays out, at the user's choice.

   Screenshots: the hosted Studio and Search Console, 7 Dec, cropped (no
   account details). Nothing about support terms (response times, a free
   period) is said: the user hasn't set them. "The site shows each issue"
   is how the newsletter is built; it waits on the deploy hook's value in
   Vercel being fixed (7 Dec). */
import type { Group, Section } from "./sections";
import studioOverview from "./studio-overview.png";
import studioAnalytics from "./studio-analytics.png";
import searchConsole from "./search-console.png";

export const GROUPS: Group[] = [
  { id: "launch-group", tab: "The Launch", sections: ["overview", "whats-new", "tour"] },
  { id: "tracking-group", tab: "Tracking and Essentials", sections: ["analytics", "google", "safety"] },
  { id: "handover-group", tab: "Handover and Training", sections: ["accounts", "dashboard", "everyday", "enquiries"] },
  { id: "support-group", tab: "Support and Next Steps", sections: ["help", "sharing", "after"] },
];

const step = (id: string, n: number, title: string, x: number, text?: string) => ({ id, kind: "step" as const, n, title, text, x, y: 65, w: 210, h: 110 });
const fourSteps = (ids: string[], titles: [string, string?][]) => ({
  w: 1000,
  h: 130,
  nodes: titles.map(([title, text], k) => step(ids[k], k + 1, title, [115, 372, 628, 885][k], text)),
  edges: ids.slice(1).map((id, k) => ({ from: ids[k], to: id })),
});

export const SECTIONS: Section[] = [
  {
    id: "overview",
    tab: "Introduction",
    title: "addd.io is live",
    lede: "A tour of the new site, what keeps track of it, everything you need to run it yourself, and how support works from here.",
    agenda: [
      { n: "1", title: "The launch", text: "What’s new, and a tour of the live site", href: "#whats-new" },
      { n: "2", title: "Tracking and essentials", text: "Visitors, Google, security and backups", href: "#analytics" },
      { n: "3", title: "Handover and training", text: "Your accounts and everyday tasks", href: "#accounts" },
      { n: "4", title: "Support and next steps", text: "Getting help, and sharing the new site", href: "#help" },
    ],
  },

  {
    id: "whats-new",
    tab: "What’s new",
    title: "What’s new",
    lede: "addd.io is now your own website rather than a page on beehiiv, and every word on it is yours to change.",
    lists: [
      {
        title: "On the site",
        items: [
          "A page for each service: Workflow Workshop, Early Stage Design, Technology Blueprint, Ongoing Advisory, AEC Tech Partners and Software & Licensing Audit",
          "Reports & Guides, each report with its own page and sign-up",
          "Every past newsletter issue, in the site’s design",
          "Free Tech Stacks",
          "Built for phones and tablets as well as computers",
        ],
      },
      {
        title: "Behind it",
        items: [
          "Every word, picture and link editable in Sanity",
          "Report sign-ups start their own beehiiv automation",
          "Enquiries emailed straight to you",
          "Visitor numbers inside Sanity",
          "Old links still lead to the right page",
        ],
      },
    ],
  },

  {
    id: "tour",
    tab: "A tour of the site",
    title: "A tour of the live site",
    lede: "Open each one, on a computer and then on your phone, and note anything that looks off.",
    agendaLabel: "Open on the call",
    agenda: [
      { n: "1", title: "Home", text: "The first impression", href: "https://addd.io" },
      { n: "2", title: "A service page", text: "Technology Blueprint, for example", href: "https://addd.io/technology-blueprint" },
      { n: "3", title: "Reports & Guides", text: "Every report in one place", href: "https://addd.io/reports" },
      { n: "4", title: "A report", text: "Its page and sign-up form", href: "https://addd.io/reports/ai-in-the-built-environment" },
      { n: "5", title: "Newsletter", text: "Every past issue", href: "https://addd.io/newsletter" },
      { n: "6", title: "Contact", text: "Send a test enquiry together", href: "https://addd.io/contact" },
    ],
    notes: ["Small fixes I’ll sort straight away. Bigger ideas go on a list for a later round."],
  },

  {
    id: "analytics",
    tab: "Visitors",
    title: "Visitors",
    lede: "Who visits addd.io, how they find it and what they read, in Sanity under Analytics.",
    link: { label: "Open Sanity", href: "https://addd.sanity.studio" },
    image: { src: studioAnalytics, alt: "Sanity’s Analytics: periods to choose from, visitors and page views, a chart of visitors per day, then the most-read pages and where visitors came from." },
    callouts: [
      { at: [46.5, 19.7], title: "The period", text: "The last 24 hours, 7 days or 30 days, or any dates you choose." },
      { at: [28.6, 23.5], title: "Visitors and page views", text: "The totals for the period, compared with the period before." },
      { at: [28.6, 36], title: "Day by day", text: "How visits rise and fall. “Show as a table” gives the exact numbers." },
      { at: [28.6, 67.3], title: "Pages", text: "The most-read pages. Click one to see only its visitors." },
      { at: [59.9, 67.3], title: "Referrers", text: "Where visitors came from: Google, LinkedIn, the newsletter. Further down: countries and devices." },
      { at: [75.9, 13.7], title: "Refresh", text: "Fetches the latest numbers." },
    ],
    notes: [
      "Counting began this week, so the numbers grow from here.",
      "Visits are counted without cookies or personal data, so there’s nothing for visitors to accept.",
    ],
  },

  {
    id: "google",
    tab: "Google",
    title: "Google",
    lede: "Google Search Console shows how addd.io appears in Google: what people search for, and which pages Google has.",
    link: { label: "Open Search Console", href: "https://search.google.com/search-console?resource_id=sc-domain:addd.io" },
    image: { src: searchConsole, alt: "Google Search Console’s Overview for addd.io: the menu on the left, a search bar at the top, and a chart of clicks from Google search." },
    callouts: [
      { at: [39.2, 39.3], title: "Performance", text: "Clicks from Google over time. The full report shows the searches people made." },
      { at: [16.5, 62.4], title: "Pages", text: "Which pages are in Google, and why any aren’t." },
      { at: [24.7, 5.3], title: "Inspect a page", text: "Paste any addd.io address to check it’s in Google, or ask Google to look at a new page sooner." },
      { at: [16.5, 76], title: "Sitemaps", text: "The list of every page, sent to Google. It updates by itself." },
    ],
    notes: [
      "After a move, Google takes a few weeks to catch up. Old pages from the previous site show as “not found” for a while, then drop out by themselves.",
      "Published a new report? Inspect its address and request indexing to get it into Google sooner.",
    ],
  },

  {
    id: "safety",
    tab: "Security and backups",
    title: "Security and backups",
    lede: "The essentials are in place, with nothing for you to maintain.",
    lists: [
      {
        title: "Security",
        items: ["A secure connection (https) on addd.io, renewed automatically", "Sanity needs your login; the website itself has nothing to log into", "Enquiries only ever go to allister@addd.io"],
      },
      {
        title: "Backups",
        items: ["Every version of the website is kept, so any change can be undone", "Edits in Sanity reach the live site only when you publish", "Your email and newsletter were untouched by the move"],
      },
    ],
  },

  {
    id: "accounts",
    tab: "Your accounts",
    title: "Your accounts",
    lede: "Where each part of the site lives, and who holds the login.",
    lists: [
      { title: "Sanity", items: ["addd.sanity.studio", "Your login", "Pages, reports, visitors"] },
      { title: "beehiiv", items: ["As before", "Newsletter, subscribers and automations"] },
      { title: "Formspark", items: ["Your workspace", "Sends enquiries to your inbox"] },
      { title: "The domain (GoDaddy)", items: ["Your account, as before", "Email settings untouched"] },
      { title: "Google Search Console", items: ["Set up under my account", "I can add yours"] },
      { title: "Hosting (Vercel)", items: ["Looked after by me", "Nothing for you to do"] },
    ],
    notes: ["Two guides to keep: this page, and the backend guide at addd.io/backend."],
  },

  {
    id: "dashboard",
    tab: "Your dashboard",
    title: "Your dashboard",
    lede: "The first screen in Sanity shows what needs your attention, all in one place.",
    link: { label: "Open Sanity", href: "https://addd.sanity.studio" },
    image: { src: studioOverview, alt: "Sanity’s Overview: the menu on the left; four figures across the top; the latest enquiries and changes waiting to publish on the left; this week’s visitors on the right." },
    callouts: [
      { at: [17, 10], title: "The menu", text: "Overview, Page Editor, CMS Collections, Form Submissions, Analytics and Site Review, in the order you’ll use them." },
      { at: [28.6, 24.2], title: "The four figures", text: "New enquiries, visitors this week, changes waiting to publish, and unread replies. Each one leads to its details." },
      { at: [28.6, 41.6], title: "Latest enquiries", text: "The newest messages from the website’s forms. Click one to read it in full." },
      { at: [28.6, 64], title: "Waiting to publish", text: "Anything edited but not live yet. Empty means the website is up to date." },
      { at: [59.9, 41.6], title: "This week’s visitors", text: "Visitors day by day and the most-read pages. Open Analytics for more." },
      { at: [81, 16.8], title: "Shortcuts", text: "Open the website, or go straight to the Page Editor." },
    ],
  },

  {
    id: "everyday",
    tab: "Everyday tasks",
    title: "Everyday tasks",
    lede: "The things you’ll do most often. Open each one for the steps.",
    tasks: [
      { title: "Check what’s new", text: "Open Sanity. The Overview shows new enquiries, this week’s visitors, changes waiting to publish and replies." },
      { title: "Change words or pictures on a page", text: "In the Page Editor:", items: ["Open the page", "Click the part to change", "Change its words or picture in the panel", "Publish"] },
      { title: "Add a report", text: "In CMS Collections, under Reports:", items: ["Create the report", "Add its title, text and images", "Choose how it’s accessed", "Choose its beehiiv automation", "Publish"] },
      { title: "Read and answer enquiries", text: "They arrive at allister@addd.io: reply as usual. Once the Formspark workspace is upgraded, they also show in Sanity, under Form Submissions." },
      { title: "Send a newsletter", text: "Write and send it in beehiiv as you always have. The website shows each issue on its own page." },
      { title: "See how the site is doing", text: "Analytics in Sanity for visitors, and Google Search Console for how the site shows in Google." },
    ],
    notes: ["Every step in detail: the backend guide, addd.io/backend."],
  },

  {
    id: "enquiries",
    tab: "Where enquiries go",
    title: "Where enquiries go",
    lede: "Every message from the contact and enquiry forms is emailed straight to you.",
    diagram: {
      w: 1000,
      h: 300,
      nodes: [
        { id: "website", platform: "website", title: "addd.io", text: "Contact and enquiry forms", x: 150, y: 70, w: 250, h: 100 },
        { id: "formspark", platform: "formspark", text: "Receives and keeps each one", x: 500, y: 70, w: 250, h: 100 },
        { id: "inbox", platform: "gmail", text: "allister@addd.io", x: 850, y: 70, w: 250, h: 100 },
        { id: "sanity", platform: "sanity", title: "Form Submissions", text: "In Sanity, after one upgrade", x: 500, y: 245, w: 250, h: 90, muted: true },
      ],
      edges: [
        { from: "website", to: "formspark" },
        { from: "formspark", to: "inbox", label: "Email" },
        { from: "formspark", to: "sanity", dashed: true, straight: true },
      ],
    },
    notes: ["Newsletter and report sign-ups go to beehiiv instead, where your subscribers already are."],
  },

  {
    id: "help",
    tab: "Getting help",
    title: "Getting help",
    lede: "Spotted something, or want something changed? Send it over.",
    diagram: fourSteps(["h1", "h2", "h3", "h4"], [["Send a link and a sentence", "By email"], ["I take a look"], ["Small fixes go live", "As soon as they’re ready"], ["Bigger ideas", "Listed for a later round"]]),
    notes: ["A screenshot helps, but isn’t needed."],
  },

  {
    id: "sharing",
    tab: "Sharing the new site",
    title: "Sharing the new site",
    lede: "A few places worth pointing at the new addd.io.",
    lists: [
      { title: "Worth doing", items: ["Announce it in the next ADDDitive", "A LinkedIn post, linking to a report", "Your LinkedIn profile and email signature", "Anywhere that still links to the old site"] },
    ],
  },

  {
    id: "after",
    tab: "After the call",
    title: "After the call",
    lede: "What happens once we’ve been through it all.",
    diagram: fourSteps(["a1", "a2", "a3", "a4"], [["A short recap", "By email, after the call"], ["Anything you spotted", "Fixed or listed"], ["What we agreed", "Who does what, and when"], ["A check-in", "In a month or so"]]),
  },
];
