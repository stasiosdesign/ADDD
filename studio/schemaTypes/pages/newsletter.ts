import {defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {headingField, leadField, pageSection, taglineField, seoSection, textField, retired} from '../shared/fields'

/* The Newsletter page: its heading row (src/pages/newsletter.astro; the
   page's own words in src/sanity/defaults/newsletter.ts). The issues
   themselves come from beehiiv (src/newsletter/beehiiv.ts): written and
   sent there, they appear on the site by themselves, and nothing about them
   is written here (a collection until 2026-11-16). A singleton with the
   fixed ID "newsletterPage". */
export const newsletterPage = defineType({
  name: 'newsletterPage',
  title: 'ADDDitive Newsletter page',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', 'The issues come from beehiiv, where they are written and sent.', [
      leadField(),
      taglineField(),
      headingField(),
    ]),
    pageSection('archive', 'The issues', '', [
      textField(undefined, 'empty', 'When there are none yet', 2),
      textField('Only if beehiiv and the live site both fail to answer, which is rare: the issues come back by themselves.', 'unavailable', 'When they can’t be shown', 2),
      // the filters, never shown: the issues from beehiiv have no categories
      retired(headingField(undefined, 'allLabel', 'Filter: show all')),
      retired(headingField(undefined, 'resetLabel', 'Filter: clear')),
    ]),
  ],
  preview: {prepare: () => ({title: 'Newsletter page'})},
})
