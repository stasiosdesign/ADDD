import {defineField, defineType} from 'sanity'
import {SearchIcon} from '@sanity/icons/Search'
import {buttonField, headingField, hrefField, itemsField, leadField, pageSection, retired, sectionHead, taglineField, textField, seoSection} from '../shared/fields'

/* The Tech Stacks page (Free Tech Stacks), one section per part of the
   page, in the order the page shows them (src/pages/stack-diagnostic.astro;
   the page's own words in src/sanity/defaults/stack-diagnostic.ts). The
   navigation, the footer, the chevron icons and where every button and text
   link leads stay in the site's code. A singleton with the fixed ID
   "stackDiagnosticPage". */

export const stackDiagnosticPage = defineType({
  name: 'stackDiagnosticPage',
  title: 'Free Tech Stacks page',
  type: 'document',
  icon: SearchIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      headingField(),
      leadField(),
      buttonField('In the screen’s bottom-right corner.', 'button'),
      hrefField('Where the button leads; also where each stack leads, unless it has its own ADDD app link.', 'buttonHref', 'Button link'),
      // the tagline, the link to How it works and the cards' legend, from
      // the page before its rebuild (2026-11-16)
      retired(taglineField()),
      retired(defineField({name: 'linkLabel', title: 'Link label', type: 'string'})),
      retired(defineField({name: 'legend', title: 'How to read the cards', type: 'text', rows: 2})),
    ]),
    // the stacks themselves (2026-11-16: a collection before; part of the
    // page now, in its order)
    pageSection('stacks', 'Tech stacks', '', [
      itemsField('items', 'Stacks', 'techStackItem'),
    ]),
    pageSection('sheet', 'Views, list and open stack', 'In these words, {n} stands for a number, {locked} for how many stages are locked, {stage} for “stage” or “stages”, and {stack} for the stack’s name.', [
      headingField('Switches to the row of cards, e.g. “3D”.', 'view3d', 'View button: row'),
      headingField('Switches to the list, e.g. “List”.', 'viewList', 'View button: list'),
      headingField('At the top of each stack in the list, e.g. “{n} stages · {locked} locked”.', 'listCount', 'List: count'),
      headingField('At the foot of each stack in the list, e.g. “Open the stack”.', 'listOpen', 'List: link text'),
      headingField('At the top of an open stack, e.g. “Stack · {n} stages”.', 'kicker', 'Open stack: count'),
      headingField('Beside the count, e.g. “{n} locked”.', 'lockedCount', 'Open stack: locked count'),
      headingField('Beside the count when no stage is locked, e.g. “All open”.', 'allOpen', 'Open stack: none locked'),
      headingField('On each locked stage, e.g. “Locked”.', 'locked', 'Open stack: locked'),
      headingField('Beside “Locked”; leads to the ADDD app.', 'lockedLink', 'Open stack: locked link text'),
      // (2026-11-30) no longer shown: the alternatives stand without a label
      retired(headingField('Before a tool’s alternatives, e.g. “Alternatives:”.', 'alternatives', 'Open stack: alternatives label')),
      headingField('Over the stack’s note.', 'noteLabel', 'Open stack: note label'),
      headingField('On the last card, when stages are locked.', 'unlockTitle', 'Last card: title'),
      textField('When stages are locked.', 'unlockText', 'Last card: text', 3),
      headingField('On the last card, when no stage is locked.', 'openTitle', 'Last card: title, all open'),
      textField('When no stage is locked.', 'openText', 'Last card: text, all open', 2),
      buttonField('On the last card; leads to the ADDD app.', 'button', 'Last card: button text'),
    ]),
    // the sections of the page before its rebuild (2026-11-16): the page is
    // the stacks alone now
    retired(pageSection('fit', 'Who it’s for', '', [
      ...sectionHead(),
      itemsField('tiles', 'Cards', 'tile'),
      itemsField('alternatives', 'Outlined cards', 'tile'),
    ])),
    retired(pageSection('method', 'How it works', '', [
      ...sectionHead(),
      itemsField('steps', 'Stages', 'step'),
      buttonField(undefined, 'button'),
      defineField({name: 'linkLabel', title: 'Link label', type: 'string'}),
    ])),
    retired(pageSection('next', 'Where it leads', '', [
      leadField(),
      headingField(),
      itemsField('tiles', 'Cards', 'tile'),
    ])),
  ],
  preview: {prepare: () => ({title: 'Tech Stacks page'})},
})
