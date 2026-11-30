import { keyed } from './types';

/* The Software & Licensing Audit page's own words
   (src/pages/software-licensing-audit.astro), section by section, as the
   Software & Licensing Audit page document is shaped
   (studio/schemaTypes/pages/licensing-audit.ts).

   Rewritten 2026-11-30, when the audit became ADDD's fifth service, from
   the service brief: what it is, the problem, the six areas it examines,
   its intended outcomes, who it is for and how it stays independent. Only
   what is confirmed: no price, timeframe, stages, deliverables or results,
   which are still to be settled; the comparison and the next steps use the
   other services' published facts (the Technology Blueprint's eight weeks,
   the Workflow Workshop's half day). */
export const licensingAuditPage = {
  seo: {
    title: 'Software & Licensing Audit — ADDD',
    description: 'An independent audit of what an architecture practice pays for in software, how it is licensed and how much of it is used, to show where spend no longer matches what the practice needs.',
  },
  hero: {
    tagline: 'Software & Licensing Audit',
    heading: 'Know what your software costs.\nThen decide what it’s worth.',
    lede: 'An independent look at what your practice pays for in software, how it is licensed and how much of it is really used: the evidence to decide what stays, what changes and what no longer earns its place.',
    primaryButton: 'Discuss your software costs',
    secondaryButton: 'What we look at',
    statement: 'Software costs rarely rise in a single decision.\nThey build up, renewal by renewal,\nuntil the total is nobody’s decision.',
    figureFrame: 'Licences · Subscriptions',
    figureNote: ['What the practice pays for,', 'set against what it uses'],
    figurePlatform: 'Software & Licensing Audit',
    figureTags: ['Inventory', 'Licensing', 'Utilisation'],
  },
  problem: {
    tagline: 'The problem',
    heading: 'How software spend drifts',
    lede: 'Licences, subscriptions and contracts are added one need at a time and renewed by default. Spread across teams, cards and renewal dates, the total is rarely seen in one place, let alone weighed against what the practice actually uses.',
    tiles: keyed('problem', [
      { title: 'Seats no one is using', text: 'Licences stay assigned after people, projects and tools move on, and every renewal carries them forward.' },
      { title: 'Tools that do the same job', text: 'Products bought to solve one problem end up overlapping others the practice already pays for.' },
      { title: 'Terms that outlived their reasons', text: 'Licence types, tiers and contracts chosen for the practice as it was, not as it works now.' },
      { title: 'Costs that rise on their own', text: 'Subscription prices climb year on year, Revit’s among them, without a matching gain in what the practice gets from them.' },
    ]),
  },
  scope: {
    tagline: 'The audit',
    heading: 'What we look at',
    lede: 'A desk-based, investigative assessment rather than a workshop: a close look at the practice’s software and the commitments behind it, across six areas.',
    areas: keyed('area', [
      { title: 'Inventory', text: 'Which products the practice uses, subscribes to and pays for.' },
      { title: 'Licensing', text: 'The licence types, quantities and commercial commitments behind them.' },
      { title: 'Utilisation', text: 'How what the practice has bought compares with how much of it is used.' },
      { title: 'Cost', text: 'Where the spend is concentrated, and where it may be higher than it needs to be.' },
      { title: 'Duplication', text: 'Where products overlap, and which subscriptions may no longer be needed.' },
      { title: 'Fit', text: 'Whether the software supports the practice’s workflows, responsibilities and day-to-day needs.' },
    ]),
    panelLabel: 'Software & Licensing Audit',
  },
  outcomes: {
    lede: 'The aim is not a smaller bill for its own sake, but software spend the practice can explain and stand behind.',
    tagline: 'The outcome',
    heading: 'What it is designed to give you',
    items: keyed('outcome', [
      { title: 'A clear view of the spend', text: 'One account of what the practice pays for, under which licences and on what terms.' },
      { title: 'Costs worth questioning', text: 'Where licences, subscriptions or overlapping tools may no longer be needed.' },
      { title: 'Use set against cost', text: 'How much of what is bought is actually used, and where the portfolio could be rationalised.' },
      { title: 'Better-informed decisions', text: 'Evidence for the next renewal, licensing change or purchase, so software investment follows what the practice needs.' },
    ]),
    statement: 'Opportunities, not promises: what an audit finds depends on what the practice runs and how it uses it.',
  },
  audience: {
    tagline: 'Who it’s for',
    heading: 'For the people who answer for the cost',
    lede: 'Most useful where software spend is significant but no one person owns it, often in practices of around 40 to 200 people, and wherever reducing avoidable operating costs matters to the year ahead.',
    leadsLabel: 'Led by',
    leads: ['Practice and managing directors', 'Founding partners and principals', 'Finance directors and managers', 'Operations directors'],
    supportsLabel: 'With help from',
    supports: ['IT managers', 'BIM managers', 'Digital design leads'],
  },
  difference: {
    heading: 'A focused question, answered on its own',
    lede: 'Software and licensing costs are part of every Technology Blueprint. The audit takes that one question on its own, for practices whose question is cost.',
    oursLabel: 'Software & Licensing Audit',
    othersLabel: 'Technology Blueprint',
    rowsLabel: 'What is compared',
    rows: keyed('row', [
      { label: 'The question', ours: 'What are we paying for, and do we need it?', others: 'Where should technology take the practice, and in what order?' },
      { label: 'How it works', ours: 'A desk-based investigation of the practice’s software, licences and use', others: 'An eight-week, practice-wide strategy' },
      { label: 'What it covers', ours: 'Software spend, licensing and how software is used', others: 'Workflows, software and licensing, infrastructure, data, BIM, AI and governance' },
      { label: 'When it fits', ours: 'Software cost is the question in front of you', others: 'Cost is one of several connected problems' },
    ]),
  },
  why: {
    tagline: 'Why ADDD',
    heading: 'An independent view of what the practice needs',
    lede: 'ADDD doesn’t sell, resell or implement software, and accepts no payment for inclusion in its recommendations, rankings or reviews. The audit has no product to move you towards.',
    text: 'It draws on ADDD’s research into the AEC software market and on the software and licensing work that is part of every Technology Blueprint. ADDD was founded by Allister Lewis, an architect and BIM Manager by background.',
    points: keyed('point', [
      { title: 'Keeping a tool is a valid answer', text: 'The audit asks whether what you pay for is right for the practice. Sometimes the answer is to keep it.' },
      { title: 'Built around architecture', text: 'Software is weighed against how architecture practices actually work, not against a generic IT checklist.' },
    ]),
    image: { path: '/assets/images/allister-gesture-warm.jpg', alt: 'Allister Lewis, founder of ADDD', width: 1920, height: 1281 },
  },
  onward: {
    heading: 'If the question is wider than cost',
    links: keyed('next', [
      { kicker: 'Cost one of several problems?', title: 'Technology Blueprint', text: 'An eight-week, practice-wide technology strategy, with software and licensing as one part of it.', button: 'Explore the Blueprint', href: '/technology-blueprint' },
      { kicker: 'Decisions coming up all year?', title: 'Ongoing Advisory', text: 'Monthly guidance on AI, BIM, software and licensing, as the decisions arrive.', button: 'Explore Ongoing Advisory', href: '/advisory' },
    ]),
  },
  faq: {
    heading: 'Common questions',
    questions: keyed('question', [
      { question: 'How is this different from the Technology Blueprint?', answer: 'The Blueprint is a practice-wide technology strategy, and software and licensing costs are one part of it. The audit takes that one question on its own: what the practice pays for, how it is licensed and how it is used.' },
      { question: 'Is the aim to find cheaper software?', answer: 'No. The audit asks whether what the practice pays for matches what it needs. That can mean fewer licences, different terms or an overlap removed, and it can equally mean keeping what you have.' },
      { question: 'Do you sell software, or take fees from vendors?', answer: 'No. ADDD is independent of software vendors. We don’t sell, resell or implement software, and we don’t accept payment for inclusion in recommendations, rankings or reviews.' },
      { question: 'Is it a workshop?', answer: 'No. Unlike the Workflow Workshop, a half-day session with your team, the audit is desk-based: an investigation of the practice’s software and licensing.' },
      { question: 'Who in the practice is it for?', answer: 'Whoever answers for the practice’s operating costs and technology spend: directors, partners, finance and operations leads. IT, BIM and digital leads often know the detail behind the numbers.' },
    ]),
  },
  // the closing call to action's one button (ClosingCta.astro: its heading
  // is the Home page's); it opens the free call's calendar
  closing: {
    button: 'Discuss your software costs',
  },
};
