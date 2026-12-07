/* TEMPORARY (2026-12-07, at the user's word): the post-launch review at
   /post-launch, for a call with Allister a week after addd.io moved to the
   new site. The same page as the backend guide (Guide.astro), with its own
   words.

   Second pass (the same day, at the user's word: "way better, clearer,
   cleaner"): built round what a post-launch call is for, in five parts:
   the launch went cleanly (figures, then what was done since); the first
   results and what to expect of them; running the site day to day; the
   decisions only Allister can make, the heart of the call; and what
   happens next. Plain words: the services are named only where Allister
   has to act in them.

   Only what is known: nothing here claims a test that wasn't run. Left out
   on purpose: new newsletter issues reaching the site by themselves (the
   rebuild from beehiiv waits on a fix to the deploy hook's value in Vercel,
   7 Dec), a real end-to-end beehiiv sign-up (never tested, the standing
   rule) and visitor figures (counting only began this week). The figures:
   the live sitemap (99 pages), build.json (75 issues, 10 reports),
   vercel.ts (103 redirect rules). "What happens next" is a suggestion for
   the user to confirm. */
import type { Group, Section } from "./sections";
import studioOverview from "./studio-overview.png";

export const GROUPS: Group[] = [
  { id: "launch-group", tab: "The Launch", sections: ["overview", "launch", "since-launch"] },
  { id: "results-group", tab: "Early Results", sections: ["visitors", "google"] },
  { id: "running-group", tab: "Running the Site", sections: ["dashboard", "enquiries"] },
  { id: "decisions-group", tab: "Your Decisions", sections: ["needed", "later"] },
  { id: "next-group", tab: "What’s Next", sections: ["next"] },
];

export const SECTIONS: Section[] = [
  {
    id: "overview",
    tab: "Introduction",
    title: "Post-launch review",
    lede: "A week after addd.io moved to the new website: how the launch went, what the first results say, how to run the site, and the few decisions we need from you.",
    agenda: [
      { n: "1", title: "The launch", text: "What moved, and what’s been done since", href: "#launch" },
      { n: "2", title: "Early results", text: "Visitors and Google, and what to expect", href: "#visitors" },
      { n: "3", title: "Running the site", text: "Your Sanity dashboard and enquiries", href: "#dashboard" },
      { n: "4", title: "Your decisions", text: "What we need from you", href: "#needed" },
      { n: "5", title: "What’s next", text: "The next few weeks", href: "#next" },
    ],
  },

  {
    id: "launch",
    tab: "At a glance",
    title: "The launch went cleanly",
    lede: "addd.io moved to the new website on Tuesday 1 December. Everything came across, and nothing else was disturbed.",
    stats: [
      { value: "75", label: "newsletter issues", note: "Each on its own page" },
      { value: "10", label: "reports", note: "Edited in Sanity" },
      { value: "100+", label: "old links redirected", note: "To the page that replaced them" },
      { value: "0", label: "email settings changed", note: "Your email and newsletter sending untouched" },
    ],
  },

  {
    id: "since-launch",
    tab: "Since launch",
    title: "Done since launch",
    lede: "The first week’s fixes and additions.",
    checklist: [
      { when: "1 Dec", title: "Google set up", text: "addd.io verified with Google, and the list of all 99 pages sent and accepted.", status: "done" },
      { when: "1–7 Dec", title: "Old links redirected", text: "Links to the old site, in past emails, posts and Google, lead to the page that replaced them.", status: "done" },
      { when: "4 Dec", title: "Enquiry forms connected", text: "Every enquiry is emailed to allister@addd.io as it arrives.", status: "done" },
      { when: "4 Dec", title: "Privacy Policy corrected", text: "It now names the services the site actually uses.", status: "done" },
      { when: "7 Dec", title: "Newsletter pages tidied", text: "Each issue has its own title and summary in Google, and its broken email and shop links are fixed.", status: "done" },
      { when: "7 Dec", title: "New Sanity dashboard", text: "Enquiries, visitors and changes waiting to publish, on one screen.", status: "done" },
    ],
  },

  {
    id: "visitors",
    tab: "Visitors",
    title: "Visitors",
    lede: "Visitor numbers are now in Sanity, under Analytics. Counting only began this week, so it’s too early to read much into them yet.",
    link: { label: "Open Sanity", href: "https://addd.sanity.studio" },
    lists: [
      {
        title: "What you can see",
        items: ["Visitors and page views, day by day", "The most-read pages", "Where visitors came from", "Countries and devices"],
      },
      {
        title: "Worth watching over the next month",
        items: ["Which reports people open", "Visits from LinkedIn and the newsletter", "Which service pages are read most"],
      },
    ],
    notes: ["Pick any period, or click a page to see only its visitors. It uses no cookies."],
  },

  {
    id: "google",
    tab: "Google",
    title: "Google",
    lede: "Google has the full list of pages and is working through it. After a move this takes a few weeks, and that’s normal.",
    diagram: {
      w: 1000,
      h: 130,
      nodes: [
        { id: "g1", kind: "step", n: 1, title: "Site verified", text: "Done", x: 115, y: 65, w: 210, h: 110 },
        { id: "g2", kind: "step", n: 2, title: "All 99 pages sent", text: "Done", x: 372, y: 65, w: 210, h: 110 },
        { id: "g3", kind: "step", n: 3, title: "Google reads them", text: "Now", x: 628, y: 65, w: 210, h: 110 },
        { id: "g4", kind: "step", n: 4, title: "Pages show in search", text: "Over the coming weeks", x: 885, y: 65, w: 210, h: 110, muted: true },
      ],
      edges: [
        { from: "g1", to: "g2" },
        { from: "g2", to: "g3" },
        { from: "g3", to: "g4" },
      ],
    },
    notes: [
      "The home page already shows in Google, at the right address.",
      "Old pages from the previous site show as “not found” for a while, then drop out by themselves.",
    ],
  },

  {
    id: "dashboard",
    tab: "Your dashboard",
    title: "Your Sanity dashboard",
    lede: "The first screen in Sanity now shows what needs your attention. Editing and publishing work as before.",
    link: { label: "Open Sanity", href: "https://addd.sanity.studio" },
    image: { src: studioOverview, alt: "Sanity’s Overview: new enquiries, visitors in the last 7 days, changes waiting to publish and unread replies across the top; the latest enquiries, changes waiting to publish and this week’s visitors underneath; the menu on the left." },
    lists: [
      {
        title: "On the Overview",
        items: ["New enquiries", "Visitors this week", "Changes waiting to publish", "Replies in Site Review"],
      },
      {
        title: "The menu, in order",
        items: ["Overview", "Page Editor: every page", "CMS Collections: reports and newsletter", "Form Submissions: enquiries", "Analytics: visitors", "Site Review: design comments"],
      },
    ],
  },

  {
    id: "enquiries",
    tab: "Enquiries",
    title: "Enquiries",
    lede: "Every enquiry from the contact and enquiry forms goes straight to your inbox.",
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
    notes: ["To read them in Sanity too, Formspark needs one upgrade on your side (4.1). Nothing is lost meanwhile."],
  },

  {
    id: "needed",
    tab: "Needed soon",
    title: "What we need from you",
    lede: "Three things that only you can decide or write. Open each one for the details.",
    tasks: [
      {
        title: "Upgrade Formspark",
        text: "This lets you read enquiries in Sanity, next to everything else. It’s a one-off upgrade of your Formspark workspace, then an API key that can only read submissions. I’ll do the rest.",
      },
      {
        title: "Details for the Software Licensing Audit",
        text: "The page is live, but leaves out anything we haven’t confirmed. A few lines on each of these would complete it:",
        items: ["Price, and how it’s structured", "How long it takes, and the steps", "What you need from the client", "What they receive at the end", "Results from audits you’ve done"],
      },
      {
        title: "A look at privacy and consent",
        text: "Worth checking with whoever looks after your legal wording:",
        items: [
          "The Privacy Policy mentions a cookie banner and Google Analytics, which addd.io doesn’t use",
          "Reports still on HubSpot forms may set HubSpot’s cookies",
          "Some report forms make newsletter sign-up a condition of getting the report",
          "Co-branded report forms share details with a partner the policy doesn’t name",
        ],
      },
    ],
  },

  {
    id: "later",
    tab: "When you can",
    title: "When you have a moment",
    lede: "Smaller choices. Nothing is broken in the meantime.",
    tasks: [
      { title: "Newsletter issues sent twice", text: "A few issues were sent twice in beehiiv, so they appear twice on the site. Keep both, or send the second to the first?" },
      { title: "Newsletter covers", text: "About half the issue covers are animated GIFs, some over 40 MB, which makes the Newsletter page slow to load. Show a still frame instead?" },
      { title: "Page titles for Google", text: "Each page’s title and summary in Google results can be edited in Sanity. A few are longer or shorter than Google shows, so they’re worth a read." },
      { title: "Your own access to Google’s reports", text: "Google Search Console is set up under my account. I can add your Google account too, if you’d like to see it." },
    ],
  },

  {
    id: "next",
    tab: "The next few weeks",
    title: "What happens next",
    lede: "A suggested plan for the next month.",
    checklist: [
      { when: "This week", title: "Your decisions", text: "The three things in 4.1, and any of 4.2.", status: "you" },
      { when: "Ongoing", title: "I put them live", text: "Each change goes on the site as soon as it’s ready.", status: "next" },
      { when: "In a month", title: "A short check-in", text: "The first real visitor numbers, and how the site is doing in Google.", status: "next" },
    ],
    notes: ["Spotted something that looks wrong? Send it over: a link and a sentence is plenty."],
  },
];
