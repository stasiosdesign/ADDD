import { keyed } from './types';

/* The About page's own words (src/pages/about.astro), section by section, as
   the About page document is shaped (studio/schemaTypes/pages/about.ts).

   (2026-11-30) The page redesigned around Allister's copy of 26 Nov 2026,
   which is its words throughout: set into the page's new narrative (the
   opening, the founder, why ADDD exists, what it does and how it stays
   independent, the newsletter), cut where two sections said the same and
   joined where one fact leads to the next. Nothing added that the copy or
   the rest of the site doesn't say (the technology companies' card names
   what the AEC Tech Partners page offers). */
export const aboutPage = {
  seo: {
    title: 'About ADDD and Allister Lewis — ADDD',
    description: 'ADDD is an independent research and advisory business for AEC technology, founded by Allister Lewis, an architect and BIM Manager by background.',
  },
  hero: {
    tagline: 'About ADDD',
    heading: 'Better technology decisions for the people who design the built environment.',
    lede: 'ADDD is an independent research and advisory business for AEC technology. We follow the software, workflows and people changing how buildings are designed, and we help practices choose and connect their tools with confidence.',
    primaryButton: 'Talk to us about your practice',
    primaryHref: '/contact',
    secondaryButton: 'Explore the ADDD Database',
    secondaryHref: 'https://app.addd.io/',
    image: { path: '/assets/images/allister-keynote-stage-wide.webp', alt: 'Allister Lewis presenting on stage, his slides on the screen beside him and the audience in the foreground.', width: 1920, height: 1281 },
    caption: 'Allister Lewis, founder of ADDD',
  },
  founder: {
    tagline: 'Who is behind it',
    heading: 'Allister Lewis',
    image: { path: '/assets/images/allister-headshot-bw-portrait.webp', alt: 'Allister Lewis, in black and white.', width: 1000, height: 1250 },
    lede: 'An architect with more than 25 years in practice, and a BIM Manager by background.',
    text: [
      'ADDD is led by Allister Lewis. He founded it in 2022 after seeing too many practices invest in good tools that did not connect, and too many important decisions made without the information they needed.',
      'Today he writes ADDDitive, presents AEC Tech Futures and works directly with practices on their technology strategy.',
    ].join('\n'),
    facts: ['In practice — More than 25 years', 'Background — BIM Manager', 'Founded ADDD — 2022', 'Today — ADDDitive, AEC Tech Futures and practice strategy'],
    linkLabel: 'Read ADDDitive',
    linkHref: '/newsletter',
  },
  reason: {
    tagline: 'Why we exist',
    statement: 'Technology is rarely the issue. Decision-making usually is.',
    text: [
      'The industry has never had more technology to choose from, yet the practices we work with are not asking for more options. They want help knowing what to choose, and the time to do it properly.',
      'Tools are bought on the strength of a demo and end up sitting alongside each other instead of working together. Now that AI depends on the data and workflows underneath it, getting those foundations right has never mattered more.',
    ].join('\n'),
  },
  work: {
    tagline: 'What we do',
    heading: 'Research for the industry, advice for practices',
    paths: keyed('path', [
      {
        tagline: 'For everyone',
        title: 'Research anyone can use',
        text: 'Our weekly newsletter, ADDDitive, and our YouTube channel, AEC Tech Futures, cover new tools and the founders building them. The free ADDD Database lists more than 2,000 AEC tools, and ADDDStack shows how they fit together across a project.',
        linkLabel: 'Explore the ADDD Database',
        href: 'https://app.addd.io/',
      },
      {
        tagline: 'For practices',
        title: 'Advice for practices',
        text: 'We run workshops, early-stage workflow engagements, cost audits, and the Technology Blueprint, a structured review that ends with a clear roadmap.',
        linkLabel: 'Talk to us about your practice',
        href: '/contact',
      },
      {
        tagline: 'For technology companies',
        title: 'A route to practices',
        text: 'We also help technology companies reach practices, through founder stories, featured workflow episodes and practice intelligence.',
        linkLabel: 'Partner with ADDD',
        href: '/tech-firms',
      },
    ]),
    principlesTagline: 'Independent by design',
    principles: [
      'We do not implement software ourselves, which keeps our advice independent.',
      'Every sponsored piece of content is clearly labelled under our published Independence Policy.',
    ],
  },
  stay: {
    tagline: 'ADDDitive',
    heading: 'Stay in touch',
    text: 'Get the new tools, workflows and ideas worth your attention in one short weekly read.',
  },
};
