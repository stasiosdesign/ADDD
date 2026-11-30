import {defineArrayMember, defineField, defineType} from 'sanity'
import {RocketIcon} from '@sanity/icons/Rocket'
import {buttonField, headingField, itemsField, leadField, linesField, pageSection, retired, sectionHead, seoSection, stageItemsField, taglineField, textField, timelineField, timelineKeyFields, counted, placed} from '../shared/fields'

/* The AEC Tech Partners page, one section per part of the page, in the
   order the page shows them (src/pages/tech-firms.astro; the page's own
   words in src/sanity/defaults/tech-firms.ts). The hero's pattern, the
   cards' colours and crops, and where every button leads stay in the site's
   code. A singleton with the fixed ID "techFirmsPage". */
// What each partnership's folder opens (2026-11-05), one per folder in the
// folders' order (the three partnerships, then the two smaller placements):
// the page draws it on a sheet of paper (FolderDocument.astro) under the
// folder's own title, with the card's who it suits, price and terms
const partnerDocument = defineArrayMember({
  type: 'object',
  name: 'partnerDocument',
  title: 'Document',
  fields: [
    defineField({name: 'folderMeta', title: 'Folder: beside the number', type: 'string', description: 'E.g. “Price on enquiry”.'}),
    defineField({name: 'folderKind', title: 'Folder: tag', type: 'string', description: 'The tag at the folder’s foot, e.g. “Story”.'}),
    linesField('folderCovers', 'Folder: sheet lines', 'The lines on the paper showing inside the folder.'),
    defineField({name: 'kicker', title: 'Line over the title', type: 'string'}),
    defineField({name: 'lede', title: 'Summary', type: 'text', rows: 3}),
    linesField('body', 'Paragraphs', '“## ” at the start makes a heading.'),
    linesField('points', 'What you receive', 'Leave empty to use the card’s “What it includes”.'),
  ],
  preview: {select: {title: 'kicker', subtitle: 'lede'}},
})

export const techFirmsPage = defineType({
  name: 'techFirmsPage',
  title: 'AEC Tech Partners page',
  type: 'document',
  icon: RocketIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      taglineField(),
      headingField(),
      leadField(),
      buttonField('Leads to the enquiry form on the Contact page.', 'primaryButton', 'Main button text'),
      buttonField('Scrolls down to the partnership options.', 'secondaryButton', 'Second button text'),
      textField('Comes up as the opening scrolls away.', 'statement', 'Statement', 3),
    ]),
    pageSection('why', 'Why ADDD', '', [
      ...sectionHead(),
      counted(itemsField('tiles', 'Cards', 'tile'), 2, 4, 'Two to four cards, side by side in one strip.'),
      headingField(undefined, 'benefitsTitle', 'Benefits heading'),
      linesField('benefits', 'Benefits'),
      textField('Under the benefits.', 'note', 'Note', 3),
    ]),
    // the objectives, removed from the page (2026-11-04)
    retired(pageSection('routes', 'Objectives', '', [itemsField('items', 'Objectives', 'tile')])),
    pageSection('services', 'Ways to work with ADDD', '', [
      taglineField(undefined, 'tagline', 'Heading'),
      linesField('statements', 'Statements', 'One per line; three reads best.'),
      // the routes' cards, replaced by the statements
      retired(itemsField('cards', 'Routes', 'tile')),
    ]),
    pageSection('example', 'Episode format', '', [
      ...sectionHead(),
      itemsField('steps', 'Steps', 'step'),
    ]),
    pageSection('options', 'Partnership options', '', [
      // the standfirst, no longer shown (2026-11-05)
      retired(leadField()),
      taglineField(),
      headingField(),
      placed(itemsField('cards', 'Partnerships', 'priceCard'), 'The first three folders; each opens its paper in Partnership papers, which also shows the card’s “Best suited to”, note and conditions.'),
      // taken out 2026-11-30: the folder's large number says it
      retired(headingField('The word before each folder’s number, e.g. “Partnership” for “Partnership N°01”.', 'folderLabel', 'Folder label')),
      headingField('At the foot of each folder, e.g. “Open folder”.', 'folderGo', 'Folder link text'),
      headingField('The line at the top of each paper, e.g. “ADDD :: AEC Tech Partners”.', 'series', 'Papers: top line'),
      headingField('Over each summary, e.g. “In short”.', 'summaryLabel', 'Papers: summary label'),
      headingField('Over the card’s “Best suited to”.', 'audienceLabel', 'Papers: audience label'),
      headingField(undefined, 'pricingLabel', 'Papers: pricing label'),
      headingField('Same for every partnership.', 'pricingValue', 'Papers: price'),
      headingField('Over the card’s note and conditions.', 'termsLabel', 'Papers: terms label'),
      headingField('Over the list of what they receive, unless a card has its own List heading.', 'pointsLabel', 'Papers: list label'),
      buttonField('At the foot of each paper, unless a card has its own button text. Leads to the enquiry form.', 'ctaLabel', 'Papers: button text'),
    ]),
    pageSection('more', 'Smaller placements', 'The last two folders.', [
      retired(headingField()),
      placed(itemsField('cards', 'Placements', 'priceCard'), 'The last two folders; each opens its paper in Partnership papers.'),
    ]),
    pageSection('documents', 'Partnership papers', 'One per folder, in order.', [
      placed(defineField({name: 'items', title: 'Papers', type: 'array', of: [partnerDocument]}), 'One per folder: the three partnerships, then the two placements.'),
    ]),
    pageSection('process', 'Process and independence', '', [
      ...sectionHead(),
      timelineField(),
      // the timeline is one field since 2026-11-17 (timelineField); the old
      // lists are kept so the code on main can still read them, hidden
      retired(itemsField('tiles', 'Steps', 'tile')),
      retired(linesField('phases', 'Phases')),
      headingField(undefined, 'measurementTitle', 'Measurement heading'),
      textField('For promotional partnerships.', 'measurement', 'Measurement'),
      textField('For practice intelligence partnerships.', 'intelligenceMeasurement', 'Intelligence measurement', 3),
      headingField(undefined, 'independenceTitle', 'Independence heading'),
      linesField('independence', 'Independence points', 'One per line, each beside a mark.'),
      retired(stageItemsField()),
      ...timelineKeyFields(),
    ]),
    pageSection('closingCta', 'Closing section', 'This page’s own; other pages share the Home page’s.', [
      // the label on the left, no longer shown (2026-11-04); kept so the
      // code on main can still read it, hidden from the form
      retired(taglineField(undefined, 'label', 'Label')),
      headingField(),
      leadField(),
      buttonField('Leads to the enquiry form on the Contact page.', 'primaryButton', 'Button text'),
      // the second button, not shown (the call to action has one)
      retired(buttonField(undefined, 'secondaryButton', 'Second button label')),
    ]),
  ],
  preview: {prepare: () => ({title: 'AEC Tech Partners page'})},
})
