import {defineArrayMember, defineField, defineType} from 'sanity'
import {UsersIcon} from '@sanity/icons/Users'
import {buttonField, headingField, imageField, itemsField, leadField, linesField, pageSection, quoteSection, retired, sectionHead, seoSection, taglineField, placed, counted} from '../shared/fields'

/* The Ongoing Advisory page, one section per part of the page, in the order the
   page shows them (src/pages/advisory.astro; the page's own words in
   src/sanity/defaults/advisory.ts). The navigation, the footer, the
   comparison table's column headings and where every button leads stay in
   the site's code. A singleton with the fixed ID "advisoryPage". */

// The two price cards are drawn by the page in two fixed places, so their
// list keeps its length
const FIXED = {disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy']} as const

export const advisoryPage = defineType({
  name: 'advisoryPage',
  title: 'Ongoing Advisory page',
  type: 'document',
  icon: UsersIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      headingField(),
      leadField(),
      buttonField('Opens the booking calendar.', 'primaryButton', 'Main button text'),
      buttonField('Scrolls down to the pricing.', 'secondaryButton', 'Second button text'),
      headingField('On the frame going round the loop, e.g. “Monthly session”.', 'figureFrame', 'Drawing: frame label'),
      headingField('In the middle of the loop, e.g. “Digital priorities”.', 'figurePlatform', 'Drawing: centre label'),
      placed(linesField('figureTags', 'Drawing: parts'), 'One label per part round the loop, e.g. “AI”.'),
      // the tagline, not shown by the cycle hero
      retired(taglineField()),
    ]),
    pageSection('statement', 'Statement', '', [leadField('Comes up as the opening scrolls away. One line here is one line on the page.', 'statement', 'Statement', 3)]),
    pageSection('structure', 'How it works', '', [
      taglineField(),
      headingField(),
      placed(itemsField('tiles', 'Panels', 'tile'), 'Each panel keeps its own drawing, in order: the themes, between sessions, question to decision, the membership.'),
      defineField({
        name: 'chips',
        title: 'First panel: themes',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'chip',
            title: 'Theme',
            fields: [
              defineField({name: 'name', title: 'Theme', type: 'string'}),
              defineField({name: 'on', title: 'Highlighted', type: 'boolean', initialValue: false}),
            ],
            preview: {select: {title: 'name', on: 'on'}, prepare: ({title, on}) => ({title, subtitle: on ? 'Highlighted' : undefined})},
          }),
        ],
      }),
      headingField('At both ends of the dotted line.', 'sessionLabel', 'Second panel: session'),
      headingField('Under the dotted line, e.g. “Shared channel”.', 'channelLabel', 'Second panel: channel'),
      headingField(undefined, 'pathStart', 'Third panel: start'),
      headingField(undefined, 'pathMiddle', 'Third panel: middle'),
      headingField(undefined, 'pathEnd', 'Third panel: end'),
      headingField('The dark bar at the top, e.g. “One membership”.', 'membersTitle', 'Fourth panel: title'),
      linesField('members', 'Fourth panel: who it includes', 'One bar each.'),
      headingField('Beside each of them, e.g. “Included”.', 'membersIncluded', 'Fourth panel: included'),
    ]),
    pageSection('themes', 'Themes covered', '', [
      leadField(),
      headingField('Not shown; read out by screen readers.'),
      linesField('items', 'Themes'),
      defineField({
        name: 'photos',
        title: 'Photographs',
        description: 'Beside the list, taking turns down it.',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'themePhoto',
            title: 'Photograph',
            fields: [imageField('Landscape.')],
            preview: {select: {media: 'image'}, prepare: ({media}) => ({media, title: 'Photograph'})},
          }),
        ],
      }),
    ]),
    pageSection('impact', 'Impact', '', [
      ...sectionHead(),
      counted(itemsField('tiles', 'Cards', 'tile'), 3, 4, 'Three or four cards, in one row.'),
    ]),
    pageSection('difference', 'Comparison', '', [
      // the standfirst and the small tab, no longer shown (2026-11-05)
      retired(leadField()),
      retired(taglineField()),
      headingField(),
      itemsField('rows', 'Rows', 'compareRow'),
      headingField('E.g. “Ongoing Advisory”.', 'oursLabel', 'Column: ADDD'),
      headingField('E.g. “Other”.', 'othersLabel', 'Column: others'),
      headingField('Not shown; read out by screen readers.', 'rowsLabel', 'Column: what is compared'),
    ]),
    pageSection('pricing', 'Pricing', '', [
      ...sectionHead(),
      itemsField('cards', 'Price cards', 'priceCard', 'The membership, then the Technology Blueprint, each chosen by its row beside the card. In a card’s list, “Title — detail” adds a detail.'),
    ]),
    // the page's own quote, not shown: the page has the site's testimonials
    retired(quoteSection()),
    pageSection('faq', 'Common questions', '', [
      headingField(),
      itemsField('questions', 'Questions', 'faqItem'),
      // a line under the questions, not shown by the FAQ panel
      retired(defineField({name: 'footLine', title: 'Line under the questions', type: 'string'})),
    ]),
  ],
  preview: {prepare: () => ({title: 'Ongoing Advisory page'})},
})

// The price cards keep their length: the page draws exactly two
{
  const section = advisoryPage.fields.find((f) => f.name === 'pricing') as {fields?: {name: string; options?: object}[]} | undefined
  const list = section?.fields?.find((f) => f.name === 'cards')
  if (list) list.options = {...list.options, ...FIXED}
}
