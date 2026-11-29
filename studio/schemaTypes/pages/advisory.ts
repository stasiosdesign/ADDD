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
      buttonField('Opens the booking calendar.', 'primaryButton', 'First button label'),
      buttonField('Scrolls to the pricing.', 'secondaryButton', 'Second button label'),
      headingField(undefined, 'figureFrame', 'Drawing: frame label'),
      headingField(undefined, 'figurePlatform', 'Drawing: middle'),
      placed(linesField('figureTags', 'Drawing: parts'), 'One per part of the drawing, round the loop.'),
      // the tagline, not shown by the cycle hero
      retired(taglineField()),
    ]),
    pageSection('statement', 'Statement', '', [leadField('A line break starts a new line.', 'statement', 'Statement', 3)]),
    pageSection('structure', 'How it works', '', [
      taglineField(),
      headingField(),
      placed(itemsField('tiles', 'Panels', 'tile'), 'Each panel has its own drawing: themes, members, photos, membership.'),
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
      headingField(undefined, 'sessionLabel', 'Second panel: session'),
      headingField(undefined, 'channelLabel', 'Second panel: channel'),
      headingField(undefined, 'pathStart', 'Third panel: start'),
      headingField(undefined, 'pathMiddle', 'Third panel: middle'),
      headingField(undefined, 'pathEnd', 'Third panel: end'),
      headingField(undefined, 'membersTitle', 'Fourth panel: title'),
      linesField('members', 'Fourth panel: who it includes'),
      headingField(undefined, 'membersIncluded', 'Fourth panel: included'),
    ]),
    pageSection('themes', 'Themes covered', '', [
      leadField(),
      headingField(),
      linesField('items', 'Themes'),
      defineField({
        name: 'photos',
        title: 'Photographs',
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
    pageSection('difference', 'Difference', '', [
      // the standfirst and the small tab, no longer shown (2026-11-05)
      retired(leadField()),
      retired(taglineField()),
      headingField(),
      itemsField('rows', 'Rows', 'compareRow'),
      headingField(undefined, 'oursLabel', 'Column: ours'),
      headingField(undefined, 'othersLabel', 'Column: other'),
      headingField('Hidden; for screen readers.', 'rowsLabel', 'Column: rows (hidden)'),
    ]),
    pageSection('pricing', 'Pricing', '', [
      ...sectionHead(),
      itemsField('cards', 'Cards', 'priceCard'),
    ]),
    // the page's own quote, not shown: the page has the site's testimonials
    retired(quoteSection()),
    pageSection('faq', 'Answers', '', [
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
