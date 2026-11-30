import {defineArrayMember, defineField, defineType} from 'sanity'
import {PresentationIcon} from '@sanity/icons/Presentation'
import {buttonField, headingField, hrefField, itemsField, leadField, linesField, pageSection, retired, sectionHead, seoSection, stageDetailsField, stageItemsField, taglineField, textField, timelineField, timelineKeyFields, counted, placed} from '../shared/fields'

/* The Workflow Workshop page, one section per part of the page, in the
   order the page shows them (src/pages/workshops-audits.astro; the page's
   own words in src/sanity/defaults/workshop.ts). The navigation, the
   footer and where every button leads stay in the site's code. The
   testimonials between the journey and the investment are the Home page's
   (its Testimonials section), shared with the homepage. A singleton
   with the fixed ID "workshopPage". */

// The two price cards are drawn by the page in two fixed places, with their
// own looks and buttons, so their list keeps its length
const FIXED = {disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy']} as const

// The document a folder opens, one per folder in the folders’ order: the
// page draws it on a sheet of paper (FolderDocument.astro), under the
// folder's own title
const folderDocument = defineArrayMember({
  type: 'object',
  name: 'folderDocument',
  title: 'Document',
  fields: [
    defineField({name: 'kicker', title: 'Line over the title', type: 'string', description: 'E.g. “Why one real project”.'}),
    defineField({name: 'lede', title: 'Summary', type: 'text', rows: 3}),
    linesField('body', 'Paragraphs', '“## ” at the start makes a heading.'),
    linesField('points', 'Takeaways', 'The list at the foot of the paper.'),
  ],
  preview: {select: {title: 'kicker', subtitle: 'lede'}},
})

export const workshopPage = defineType({
  name: 'workshopPage',
  title: 'Workflow Workshop page',
  type: 'document',
  icon: PresentationIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      taglineField('The name on the drawing’s base, e.g. “Workflow Workshop”.', 'tagline', 'Drawing: base label'),
      headingField(),
      leadField(),
      buttonField('Opens the booking calendar.', 'primaryButton', 'Main button text'),
      buttonField('Scrolls down to the pricing.', 'secondaryButton', 'Second button text'),
      textField('Comes up as the opening scrolls away. One line here is one line on the page.', 'statement', 'Statement', 3),
      headingField('On the frame held over the drawing, e.g. “Your project”.', 'figureFrame', 'Drawing: project label'),
      linesField('figureNote', 'Drawing: note', 'Beside the drawing, one line per entry.'),
    ]),
    pageSection('symptoms', 'Problems', '', [
      headingField(),
      counted(itemsField('tiles', 'Cards', 'tile'), 2, 4, 'Two to four cards, side by side in one strip. A fourth card repeats the first drawing.'),
    ]),
    pageSection('method', 'Inside the Workshop', '', [
      taglineField('Beside the folders on wide screens, e.g. “Outcomes”.', 'tagline', 'Side label'),
      headingField(),
      // taken out 2026-11-30: the folder's large number says it
      retired(headingField('The word before each folder’s number, e.g. “Outcome” for “Outcome N°01”.', 'folderLabel', 'Folder label')),
      headingField('At the foot of each folder, e.g. “Open folder”.', 'folderGo', 'Folder link text'),
      placed(itemsField('tiles', 'Folders', 'folderCard'), 'Each folder opens the document in the same place in Folder documents.'),
      headingField('The line at the top of each document, e.g. “ADDD :: Workflow Workshop”.', 'series', 'Documents: top line'),
      headingField('Over each summary, e.g. “In short”.', 'summaryLabel', 'Documents: summary label'),
      headingField('Over each list of takeaways, e.g. “What you take away”.', 'pointsLabel', 'Documents: list label'),
      placed(defineField({name: 'documents', title: 'Folder documents', type: 'array', of: [folderDocument]}), 'One per folder, in the folders’ order.'),
    ]),
    pageSection('journey', 'Workshop Process', '', [
      ...sectionHead(),
      timelineField(),
      // the timeline is one field since 2026-11-17 (timelineField); the old
      // lists are kept so the code on main can still read them, hidden
      retired(itemsField('steps', 'Stages', 'step')),
      retired(stageDetailsField()),
      retired(stageItemsField()),
      ...timelineKeyFields(),
    ]),
    pageSection('pricing', 'Pricing', '', [
      defineField({name: 'headingLead', title: 'Before the heading', type: 'string', description: 'Quieter words that lead into the heading, e.g. “Half a day.”'}),
      headingField('E.g. “A clear place to start.”'),
      itemsField('tiles', 'Rows', 'tile', 'Beside the price card: before, during and after the workshop.'),
      // (2026-11-30) the price card, and the panels under it, each a field of
      // its own; until then the panels were further "price cards" (and Early
      // Stage Design's second five fields beside them), kept below, hidden,
      // for the code on main
      defineField({name: 'card', title: 'Price card', type: 'priceCard', description: 'In “What it includes”, “Title — detail” adds a detail.', options: {collapsible: true, collapsed: false}}),
      counted(itemsField('next', 'Next steps', 'nextPanel'), 1, 2, 'Under the price card, leading on to another service.'),
      retired({...itemsField('cards', 'Price cards', 'priceCard'), options: FIXED}),
    ]),
    pageSection('faq', 'Common questions', '', [
      headingField(),
      itemsField('questions', 'Questions', 'faqItem'),
      // a line under the questions, not shown by the FAQ panel
      retired(defineField({name: 'footLine', title: 'Line under the questions', type: 'string'})),
    ]),
    pageSection('closing', 'Closing section', 'Its heading is edited on the Home page.', [
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
    ]),
  ],
  preview: {prepare: () => ({title: 'Workflow Workshop page'})},
})
