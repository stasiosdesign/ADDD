import {defineType, defineField} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {headingField, leadField, pageSection, taglineField, seoSection, textField} from '../shared/fields'

/* The Reports page: its heading row (src/pages/reports.astro; the page's
   own words in src/sanity/defaults/reports.ts). The reports themselves are
   a collection (documents/insights.ts), listed newest first, and the filter
   buttons are made from their categories. A singleton with the fixed ID
   "reportsPage". */
export const reportsPage = defineType({
  name: 'reportsPage',
  title: 'Reports & Guides page',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      leadField(),
      taglineField(),
      headingField(),
    ]),
    pageSection('archive', 'The reports', '', [
      textField(undefined, 'empty', 'When there are none yet', 2),
      headingField('The first filter button; the others are the categories.', 'allLabel', 'Filter: show all'),
      headingField('The last filter button.', 'resetLabel', 'Filter: clear'),
    ]),
    pageSection('reportPage', 'Report pages', 'Shared by every report’s page.', [
      defineField({name: 'formatDefault', title: 'What it is, by default', type: 'string', description: 'E.g. “Report”. Used when a report leaves its own empty.'}),
      defineField({name: 'freeLabel', title: 'Instead of a price', type: 'string', description: 'For free reports, here and on their cards, e.g. “Free”.'}),
      defineField({name: 'wasLabel', title: 'Label for the price before discount', type: 'string', description: 'The word before it on a report’s price card, e.g. “Was” (“Was £499”).'}),
      defineField({name: 'freeButton', title: 'Button text: free report', type: 'string', description: 'Unless the report has its own.'}),
      defineField({name: 'buyButton', title: 'Button text: paid report', type: 'string', description: 'Unless the report has its own.'}),
      defineField({name: 'insideLink', title: 'What’s inside: button text', type: 'string', description: 'At the top; jumps down to the contents.'}),
      defineField({name: 'coversTagline', title: 'What’s inside: tagline', type: 'string'}),
      defineField({name: 'coversHeading', title: 'What’s inside: heading', type: 'string'}),
      defineField({name: 'audienceTagline', title: 'Who it’s for: tagline', type: 'string'}),
      defineField({name: 'audienceHeading', title: 'Who it’s for: heading', type: 'string'}),
      defineField({name: 'getTagline', title: 'Getting it: tagline', type: 'string'}),
      defineField({name: 'getHeading', title: 'Getting it: heading', type: 'string'}),
      defineField({name: 'includesLabel', title: 'Getting it: list title', type: 'string'}),
      defineField({name: 'formTitle', title: 'Getting it: form name (hidden)', type: 'string', description: 'Not shown; read out by screen readers before the report’s title.'}),
      defineField({name: 'partnerButton', title: 'Partner panel: button text', type: 'string', description: 'Unless the report has its own.'}),
      defineField({name: 'relatedTagline', title: 'Related: tagline', type: 'string'}),
      defineField({name: 'relatedHeading', title: 'Related: heading', type: 'string'}),
      defineField({name: 'relatedText', title: 'Related: text', type: 'text', rows: 2}),
      defineField({name: 'relatedButton', title: 'Related: button text', type: 'string', description: 'Leads to the Reports & Guides page.'}),
    ]),
  ],
  preview: {prepare: () => ({title: 'Reports & Guides page'})},
})
