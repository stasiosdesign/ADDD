import {defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {buttonField, headingField, hrefField, itemsField, leadField, pageSection, quoteSection, retired, seoSection, stageItemsField, taglineField, textField, stageDetailsField, timelineField, timelineKeyFields, placed} from '../shared/fields'

/* The Technology Blueprint page, one section per part of the page, in the
   order the page shows them (src/pages/technology-blueprint.astro; the
   page's own words in src/sanity/defaults/blueprint.ts). The navigation,
   the footer, the filter buttons, the enquiry form's inputs and where every
   button and link leads stay in the site's code. A singleton with the fixed
   ID "blueprintPage". */

/** A text link beside a button; where it leads stays in the site's code. */
const linkField = (description: string) => defineField({name: 'linkLabel', title: 'Second button text', type: 'string', description})

export const blueprintPage = defineType({
  name: 'blueprintPage',
  title: 'Technology Blueprint page',
  type: 'document',
  icon: BlockElementIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      // the tagline, not shown by the network hero
      retired(taglineField()),
      headingField(),
      leadField(),
      buttonField('Opens the booking calendar.', 'button', 'Main button text'),
      linkField('Scrolls down to Delivery.'),
      textField('Comes up as the opening scrolls away. One line here is one line on the page.', 'statement', 'Statement', 3),
    ]),
    pageSection('benefits', 'Benefits', '', [
      headingField(),
      headingField('E.g. “(How ADDD Helps)”.', 'note', 'Note under the heading'),
      placed(itemsField('tiles', 'Cards', 'tile'), 'Each card keeps its own drawing. Words between double asterisks in a card’s text, like **this**, are set bold.'),
    ]),
    pageSection('examine', 'What we look at', '', [
      headingField(),
      itemsField('tabs', 'Tabs', 'step', 'Each tab’s label is on the tab; its title and text fill the panel it opens.'),
      headingField('At the foot of each panel, after the heading, e.g. “Technology Blueprint”.', 'panelLabel', 'Panel label'),
      // the single card the page showed before its tabs worked (2026-11-04);
      // kept so the code on main can still read it, hidden from the form
      retired(taglineField(undefined, 'cardTagline', 'Card tagline')),
      retired(headingField(undefined, 'cardHeading', 'Card heading')),
      retired(textField(undefined, 'cardText', 'Card text')),
      // the standfirst and the tagline, not shown beside the tabs
      retired(leadField()),
      retired(taglineField()),
    ]),
    pageSection('delivery', 'Delivery', '', [
      taglineField(),
      headingField(),
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
      // the “Learn” link beside the button, no longer shown (2026-11-04);
      // kept so the code on main can still read it, hidden from the form
      retired(linkField('')),
      timelineField(),
      // the timeline is one field since 2026-11-17 (timelineField); the old
      // lists are kept so the code on main can still read them, hidden
      retired(itemsField('steps', 'Stages', 'step')),
      retired(stageDetailsField()),
      retired(stageItemsField()),
      ...timelineKeyFields(),
    ]),
    // the page now shows the Home page's testimonials (2026-11-04); kept
    // so the code on main can still read it, hidden from the form
    retired(quoteSection()),
    pageSection('enquiry', 'Enquiry', '', [
      taglineField(),
      headingField(),
      leadField(),
      defineField({name: 'email', title: 'Email address', type: 'string'}),
      // the telephone number, taken off the site on 2026-11-30: hidden
      retired(defineField({name: 'phone', title: 'Phone number', type: 'string'})),
      defineField({name: 'address', title: 'Address', type: 'string'}),
      headingField(undefined, 'nameLabel', 'Form: name label'),
      headingField(undefined, 'emailLabel', 'Form: email label'),
      headingField(undefined, 'messageLabel', 'Form: message label'),
      headingField('Shown faintly in the empty message box.', 'messagePlaceholder', 'Form: message prompt'),
      headingField('Beside the tick box.', 'consent', 'Form: consent'),
      buttonField(),
    ]),
    pageSection('faq', 'Common questions', '', [
      headingField(),
      itemsField('questions', 'Questions', 'faqItem'),
      // a line under the questions, not shown by the FAQ panel
      retired(defineField({name: 'footLine', title: 'Line under the questions', type: 'string'})),
    ]),
  ],
  preview: {prepare: () => ({title: 'Technology Blueprint page'})},
})
