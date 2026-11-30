import {defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {buttonField, headingField, imageField, leadField, linesField, pageSection, retired, taglineField, seoSection, textField} from '../shared/fields'

/* The Contact page (src/pages/contact.astro; the page's own words in
   src/sanity/defaults/contact.ts): Allister's details on the pass on the
   lanyard, and the enquiry form beside it, its labels, prompts, topics and
   messages (all in the Studio since 2026-11-16). The pass's button is the
   free call's (the Home page's Free call booking section). A singleton with
   the fixed ID "contactPage". */
export const contactPage = defineType({
  name: 'contactPage',
  title: 'Contact page',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', 'The page’s hidden heading, the email on the pass, and the form’s button.', [
      headingField('Not shown; read out by screen readers.', 'contactHeading', 'Page heading (hidden)'),
      headingField('On the pass.', 'email', 'Email'),
      // the telephone number, taken off the site on 2026-11-30: hidden
      retired(headingField(undefined, 'phone', 'Phone')),
      buttonField('Sends the enquiry form.', 'button', 'Send button text'),
      // the opening's words, the form's hidden heading and the address,
      // from the page before the pass (2026-11-04): the pass and the form
      // are the page now
      retired(taglineField()),
      retired(headingField()),
      retired(leadField()),
      retired(headingField(undefined, 'formHeading', 'Form heading (hidden)')),
      retired(headingField(undefined, 'address', 'Address')),
    ]),
    pageSection('pass', 'The pass', 'Its button’s words are set on the Home page, in Free call booking.', [
      headingField('At the top of the pass, beside the year.', 'label', 'Pass name'),
      imageField('Upright, 4:5.', 'portrait', 'Portrait'),
      headingField(undefined, 'name', 'Name'),
      headingField(undefined, 'role', 'Role'),
      headingField(undefined, 'emailLabel', 'Email label'),
      retired(headingField(undefined, 'phoneLabel', 'Phone label')),
    ]),
    pageSection('form', 'The enquiry form', 'In the messages, {n} stands for a number and {email} for the email on the pass.', [
      headingField(undefined, 'nameLabel', 'Name: label'),
      headingField(undefined, 'namePlaceholder', 'Name: prompt'),
      headingField(undefined, 'nameError', 'Name: when missed'),
      headingField(undefined, 'emailLabel', 'Email: label'),
      headingField(undefined, 'emailPlaceholder', 'Email: prompt'),
      headingField(undefined, 'emailError', 'Email: when missed'),
      headingField(undefined, 'topicLabel', 'Topic: label'),
      headingField('Shown before a topic is chosen.', 'topicPlaceholder', 'Topic: prompt'),
      linesField('topics', 'Topics', 'One per line. Must include the AEC Tech Partners topic, written as below.'),
      headingField(undefined, 'topicError', 'Topic: when missed'),
      headingField(undefined, 'messageLabel', 'Message: label'),
      headingField(undefined, 'messagePlaceholder', 'Message: prompt'),
      headingField(undefined, 'messageError', 'Message: when missed'),
      headingField(undefined, 'oneError', 'One field missed'),
      headingField('E.g. “{n} fields need your attention.”', 'manyErrors', 'Several fields missed'),
      textField('Shown instead of sending while the form isn’t connected.', 'notConnected', 'Not connected yet', 2),
      headingField(undefined, 'sending', 'Sending'),
      textField(undefined, 'sent', 'Sent', 2),
      textField(undefined, 'failed', 'Not sent', 2),
      headingField('Must match one of the topics exactly.', 'partnerTopic', 'AEC Tech Partners topic'),
      textField('The message’s first line for a visitor who comes from a partnership button.', 'partnerMessage', 'Partnership message', 2),
      textField('The same, from a named partnership’s button; {offer} stands for its name.', 'offerMessage', 'Named partnership message', 2),
    ]),
  ],
  preview: {prepare: () => ({title: 'Contact page'})},
})
