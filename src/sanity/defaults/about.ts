import { keyed } from './types';

/* The About page's own words (src/pages/about.astro), section by section, as
   the About page document is shaped (studio/schemaTypes/pages/about.ts).
   The copy is Allister's of 26 Nov 2026, set into the page's sections as
   they were (Validation now the founder). The two picture slots there ship empty: the page draws plain
   placeholders until pictures are set in the Studio. */
export const aboutPage = {
  seo: {
    title: 'About — ADDD',
    description: 'ADDD is an independent research and advisory business for AEC technology. We help practices choose and connect their tools with confidence.',
  },
  hero: {
    heading: 'Better technology decisions for the people who design the built environment.',
    lede: 'ADDD is an independent research and advisory business for AEC technology. We follow the software, workflows and people changing how buildings are designed, and we help practices choose and connect their tools with confidence.',
    primaryButton: 'Talk to us',
    secondaryButton: 'ADDD Database',
    primaryHref: '/contact',
    secondaryHref: 'https://app.addd.io/',
  },
  foundation: {
    tagline: 'Why we exist',
    statement:
      'The industry has never had more technology to choose from, yet practices are not asking for more options. They want help knowing what to choose. Technology is rarely the issue. Decision-making usually is.',
    primaryButton: 'Services',
    secondaryButton: 'Resources',
    primaryHref: '/workshops-audits',
    secondaryHref: '/reports',
  },
  perspective: {
    lede: 'Tools are bought on the strength of a demo and end up sitting alongside each other instead of working together. Now that AI depends on the data and workflows underneath it, getting those foundations right has never mattered more.',
    tagline: 'What we do',
    heading: 'Research, advice and an independent view',
    tiles: keyed('tile', [
      {
        title: 'Research anyone can use',
        text: 'Our weekly newsletter, ADDDitive, and our YouTube channel, AEC Tech Futures, cover new tools and the founders building them. The free ADDD Database lists more than 2,000 AEC tools, and ADDDStack shows how they fit together across a project.',
        linkLabel: 'Subscribe to ADDDitive',
      },
      {
        title: 'Advice for practices',
        text: 'We run workshops, early-stage workflow engagements, cost audits, and the Technology Blueprint, a structured review that ends with a clear roadmap. We do not implement software ourselves, which keeps our advice independent.',
        linkLabel: 'Our services',
      },
      {
        title: 'A route to practices for technology companies',
        text: 'We also help technology companies reach practices. Every sponsored piece of content is clearly labelled under our published Independence Policy.',
        linkLabel: 'Partner with ADDD',
      },
    ]),
  },
  validation: {
    tagline: 'Founder',
    heading: 'Allister Lewis',
    image1: { path: '', alt: '' },
    image2: { path: '', alt: '' },
    text: 'ADDD is led by Allister Lewis, an architect with more than 25 years in practice and a BIM Manager by background. He founded ADDD in 2022 after seeing too many practices invest in good tools that did not connect, and too many important decisions made without the information they needed. Today he writes ADDDitive, presents AEC Tech Futures and works directly with practices on their technology strategy.',
    button: 'Talk to Allister',
    buttonHref: '/contact',
  },
};
