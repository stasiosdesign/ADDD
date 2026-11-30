import {defineField, defineType} from 'sanity'
import {BillIcon} from '@sanity/icons/Bill'
import {buttonField, headingField, imageField, itemsField, leadField, linesField, pageSection, retired, seoSection, taglineField, textField, counted} from '../shared/fields'

/* The Software & Licensing Audit page, one section per part of the page, in
   the order the page shows them (src/pages/software-licensing-audit.astro;
   the page's own words in src/sanity/defaults/licensing-audit.ts). The
   navigation, the footer, the drawings and where every button leads stay
   in the site's code. A singleton with the fixed ID "licensingAuditPage".

   Rebuilt 2026-11-30 as ADDD's fifth service, on the other service pages'
   parts: the template's sections (who it's for, a four-stage method, where
   it leads) are retired, kept with their words but hidden. */
export const licensingAuditPage = defineType({
  name: 'licensingAuditPage',
  title: 'Software & Licensing Audit page',
  type: 'document',
  icon: BillIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      taglineField(),
      textField('Press Enter where line two should start.', 'heading', 'Heading', 2),
      leadField(undefined, 'lede', 'Intro', 4),
      buttonField('Opens the booking calendar.', 'primaryButton', 'Main button text'),
      buttonField('Scrolls down to What we look at.', 'secondaryButton', 'Second button text'),
      textField('Comes up as the opening scrolls away. One line here is one line on the page.', 'statement', 'Statement', 3),
      headingField('On the frame held over the drawing, e.g. “Licences · Subscriptions”.', 'figureFrame', 'Drawing: frame label'),
      // the note on the drawing's frame; the page's own drawing (the ledger,
      // 2026-11-30) says it for itself, so it is no longer shown: hidden
      retired(linesField('figureNote', 'Drawing: note')),
      headingField('The name on the drawing’s base.', 'figurePlatform', 'Drawing: base label'),
      counted(linesField('figureTags', 'Drawing: tags'), 1, 3, 'One to three labels, set around the drawing.'),
      retired(buttonField(undefined, 'button')),
      retired(defineField({name: 'linkLabel', title: 'Link text', type: 'string'})),
    ]),
    pageSection('problem', 'The problem', '', [
      taglineField(),
      headingField(),
      leadField(),
      counted(itemsField('tiles', 'Cards', 'tile'), 2, 4, 'Two to four, one to a row beside its own drawing (in order: lockers, a stack, a rising line, a padlock). Three since 2026-11-30.'),
    ]),
    pageSection('scope', 'What we look at', '', [
      taglineField(),
      headingField(),
      leadField(),
      itemsField('areas', 'Areas', 'tile', 'All six shown together, each its title and its line.'),
      // the label at the foot of each tab's panel; the areas are no longer
      // tabs since the page's second design (2026-11-30): hidden
      retired(headingField(undefined, 'panelLabel', 'Panel label')),
    ]),
    pageSection('outcomes', 'What it gives you', '', [
      leadField(),
      taglineField(),
      headingField(),
      counted(itemsField('items', 'Outcomes', 'tile'), 3, 4, 'Three or four cards, in one row.'),
      textField('Beside the red mark.', 'statement', 'Line under the cards', 2),
    ]),
    pageSection('audience', 'Who it’s for', '', [
      taglineField(),
      headingField(),
      leadField(),
      headingField('Over the first list, e.g. “Led by”.', 'leadsLabel', 'First list: label'),
      linesField('leads', 'First list', 'One role per entry.'),
      headingField('Over the second list, e.g. “With help from”.', 'supportsLabel', 'Second list: label'),
      linesField('supports', 'Second list', 'One role per entry.'),
    ]),
    pageSection('difference', 'Comparison', 'The audit beside the Technology Blueprint.', [
      headingField(),
      leadField(),
      itemsField('rows', 'Rows', 'compareRow'),
      headingField('E.g. “Software & Licensing Audit”.', 'oursLabel', 'Column: this service'),
      headingField('E.g. “Technology Blueprint”.', 'othersLabel', 'Column: the other'),
      headingField('Not shown; read out by screen readers.', 'rowsLabel', 'Column: what is compared'),
    ]),
    pageSection('why', 'Why ADDD', '', [
      taglineField(),
      headingField(),
      leadField(),
      textField(),
      itemsField('points', 'Points', 'tile'),
      imageField(),
    ]),
    pageSection('onward', 'Where it can lead', '', [
      headingField('Over the panels.'),
      counted(itemsField('links', 'Next steps', 'nextPanel'), 1, 2, 'One or two panels, each leading on to another service.'),
    ]),
    pageSection('faq', 'Common questions', '', [
      headingField(),
      itemsField('questions', 'Questions', 'faqItem'),
    ]),
    pageSection('closing', 'Closing section', 'Its heading is edited on the Home page.', [
      buttonField('Opens the booking calendar.'),
    ]),
    // the template's sections, until 2026-11-30: kept, not shown
    retired(
      pageSection('fit', 'Who it’s for (before 30 Nov)', '', [
        leadField(),
        taglineField(),
        headingField(),
        itemsField('tiles', 'Cards', 'tile'),
        itemsField('alternatives', 'Outlined cards', 'tile'),
      ]),
    ),
    retired(
      pageSection('method', 'How it works (before 30 Nov)', '', [
        leadField(),
        taglineField(),
        headingField(),
        itemsField('steps', 'Stages', 'step'),
        buttonField(undefined, 'button'),
        defineField({name: 'linkLabel', title: 'Link text', type: 'string'}),
      ]),
    ),
    retired(
      pageSection('next', 'Where it leads (before 30 Nov)', '', [
        leadField(),
        headingField(),
        itemsField('tiles', 'Cards', 'tile'),
      ]),
    ),
  ],
  preview: {prepare: () => ({title: 'Software & Licensing Audit page'})},
})
