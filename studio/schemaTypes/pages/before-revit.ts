import {defineArrayMember, defineField, defineType} from 'sanity'
import {EditIcon} from '@sanity/icons/Edit'
import {buttonField, headingField, hrefField, imageField, itemsField, leadField, linesField, pageSection, seoSection, taglineField, textField, counted, retired} from '../shared/fields'

/* The Before Revit page, one section per part of the page, in the order the
   page shows them (src/pages/before-revit.astro; the page's own words in
   src/sanity/defaults/before-revit.ts). The navigation, the footer and
   where every button leads stay in the site's code. A singleton with the
   fixed ID "beforeRevitPage". Eight sections since 2026-11-05 (the second
   rebuild): every field the page showed before keeps its name and type, so
   the code on main still reads them. */

// The two price cards are drawn by the page in two fixed places, with their
// own looks and buttons, so their list keeps its length
const FIXED = {disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy']} as const

export const beforeRevitPage = defineType({
  name: 'beforeRevitPage',
  title: 'Early Stage Design page',
  type: 'document',
  icon: EditIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      // (2026-11-30) no longer shown: the label over the hero, at the user's word
      retired(taglineField()),
      // a text (it was a single line): a line break written in it is where
      // the heading's second line starts (the same value either way)
      textField('Press Enter where line two should start.', 'heading', 'Heading', 2),
      leadField(),
      buttonField('Opens the booking calendar.', 'primaryButton', 'Main button text'),
      buttonField('Scrolls down to the method.', 'secondaryButton', 'Second button text'),
      textField('Comes up as the opening scrolls away. One line here is one line on the page.', 'statement', 'Statement', 3),
      headingField('On the frame held over the drawing, e.g. “Revit · Archicad”.', 'figureFrame', 'Drawing: frame label'),
      linesField('figureNote', 'Drawing: note', 'Beside the drawing, one line per entry.'),
      headingField('The name on the drawing’s base, e.g. “Early-stage design”.', 'figurePlatform', 'Drawing: base label'),
      counted(linesField('figureTags', 'Drawing: tags'), 1, 3, 'One to three labels, set around the drawing.'),
      headingField('With the row of practice logos at the foot of the opening.', 'trustLabel', 'Practices: label'),
      defineField({
        name: 'practices',
        title: 'Practices',
        type: 'array',
        description: 'Their logos, in a row at the foot of the opening. Four fit.',
        of: [defineArrayMember({type: 'reference', to: [{type: 'client'}]})],
        options: {sortable: true},
      }),
    ]),
    pageSection('problem', 'The challenge', '', [
      taglineField(),
      headingField(),
      leadField(),
      counted(itemsField('tiles', 'Cards', 'tile'), 2, 4, 'Two to four cards, side by side in one strip. A fourth card repeats the first drawing.'),
    ]),
    pageSection('scope', 'The scope', '', [
      taglineField(),
      headingField(),
      leadField(),
      itemsField('areas', 'Focus areas', 'tile', 'Each area’s title is its tab; its text, the heading of the panel it opens.'),
      headingField('At the foot of each panel, after the area’s title, e.g. “Early Stage Design”.', 'panelLabel', 'Panel label'),
    ]),
    pageSection('method', 'The method', '', [
      leadField(),
      taglineField(),
      headingField(),
      itemsField('steps', 'Steps', 'step', 'Each step’s label and title also make the rows beside the price card.'),
    ]),
    pageSection('output', 'The output', '', [
      leadField(),
      taglineField(),
      headingField(),
      counted(itemsField('deliverables', 'Deliverables', 'tile'), 3, 4, 'Three or four cards, in one row.'),
      textField('Beside the red mark.', 'statement', 'Line under the cards', 2),
    ]),
    pageSection('why', 'Why ADDD', '', [
      taglineField(),
      headingField(),
      leadField(),
      textField(),
      itemsField('points', 'Points', 'tile'),
      imageField(),
    ]),
    pageSection('pricing', 'Investment', '', [
      taglineField(),
      headingField(),
      leadField(),
      // (2026-11-30) the price card, and the panels under it, each a field of
      // its own; until then the panels were further "price cards" (and Early
      // Stage Design's second five fields beside them), kept below, hidden,
      // for the code on main
      defineField({name: 'card', title: 'Price card', type: 'priceCard', description: 'In “What it includes”, “Title — detail” adds a detail.', options: {collapsible: true, collapsed: false}}),
      counted(itemsField('next', 'Next steps', 'nextPanel'), 1, 2, 'Under the price card, leading on to another service.'),
      retired({...itemsField('cards', 'Price cards', 'priceCard'), options: FIXED}),
      // the line over both panels, no longer shown (2026-11-05: each panel
      // has its own question); kept so the code on main can still read it
      {...defineField({name: 'nextHeading', title: 'Line over the panels', type: 'string', description: 'No longer shown.'}), hidden: true},
      retired(defineField({name: 'blueprintQuestion', title: 'Blueprint panel: question', type: 'string'})),
      retired(defineField({name: 'blueprintTitle', title: 'Blueprint panel: title', type: 'string'})),
      retired(defineField({name: 'blueprintText', title: 'Blueprint panel: text', type: 'text', rows: 2})),
      retired(buttonField(undefined, 'blueprintButton', 'Blueprint panel: button text')),
      retired(hrefField(undefined, 'blueprintHref', 'Blueprint panel: link')),
    ]),
    pageSection('faq', 'Common questions', '', [
      taglineField(),
      headingField(),
      itemsField('questions', 'Questions', 'faqItem'),
    ]),
    pageSection('closing', 'Closing section', 'Its heading is edited on the Home page.', [
      buttonField('Opens the booking calendar.'),
    ]),
  ],
  preview: {prepare: () => ({title: 'Before Revit page'})},
})
