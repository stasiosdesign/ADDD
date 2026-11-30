import {defineArrayMember, defineField} from 'sanity'
import {BlockItem} from '@stasiosdesign/sanity-cms'
import {buttonField, headingField, hrefField, imageField, linesField, linksField, pageSection, taglineField, textField, retired} from '../shared/fields'

/* What every page shares (2026-11-16, when every field of the site was
   connected to Sanity): the navigation, the newsletter signup, the footer
   and the free call's booking dialog. Kept in the Home page document, as
   the closing call to action is, so a change here shows on every page; the
   site reads them once per request (siteDocument, src/sanity/content.ts),
   falling back to src/sanity/defaults/home.ts for any field left empty. */

/** A link with its words: the label and where it leads */
const linkObject = (name: string, title: string, description?: string) =>
  defineField({name, title, type: 'link', description, options: {collapsible: true, collapsed: false}})

/** A box of the Resources dropdown: its name, its line and where it leads */
const tileObject = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'object',
    description,
    options: {collapsible: true, collapsed: true},
    fields: [
      defineField({name: 'name', title: 'Name', type: 'string'}),
      textField(undefined, 'text', 'Text', 2),
      hrefField(),
    ],
  })

export const navSection = pageSection(
  'nav',
  'Navigation (every page)',
  '',
  [
    linkObject('partners', 'AEC Tech Partners link'),
    headingField('Opens the Services dropdown.', 'servicesLabel', 'Services button text'),
    headingField('Opens the Resources dropdown.', 'resourcesLabel', 'Resources button text'),
    linksField('links', 'Links after the dropdowns'),
    linkObject('signIn', 'Sign in link'),
    linkObject('contact', 'Contact button'),
    defineField({
      name: 'services',
      title: 'Services dropdown',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'navService',
          title: 'Service card',
          components: {item: BlockItem},
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', description: 'E.g. “Tech Blueprint”.'}),
            defineField({name: 'stem', title: 'Changing name: start', type: 'string', description: 'The part that stays, e.g. “Work”. Leave empty for a name that doesn’t change.'}),
            linesField('words', 'Changing name: endings', 'One per line, e.g. “shop” and “flow”; the first completes the name.'),
            linesField('lines', 'Text', 'Two lines, the first longer.'),
            hrefField('E.g. /advisory.'),
          ],
          preview: {select: {title: 'name', subtitle: 'href'}},
        }),
      ],
    }),
    tileObject('stacksTile', 'Free Tech Stacks box'),
    tileObject('databaseTile', 'Software Database box', 'Add ↗ after the name to mark a link to another website.'),
    defineField({
      name: 'reportTile',
      title: 'Featured report box',
      type: 'object',
      description: 'Shows the report switched to Featured in Reports: its title, cover and page.',
      options: {collapsible: true, collapsed: true},
      fields: [
        // the report's own title, page and cover since 2026-11-30 (the
        // featured report); kept for a site without any report
        retired(defineField({name: 'name', title: 'Report title', type: 'string'})),
        defineField({name: 'label', title: 'Label', type: 'string', description: 'E.g. “Featured report”.'}),
        defineField({name: 'cta', title: 'Link text', type: 'string', description: 'E.g. “Read the report”.'}),
        retired(hrefField('E.g. /reports/the-state-of-ai.')),
        retired(imageField()),
      ],
    }),
    tileObject('reportsTile', 'Reports & Guides box'),
    tileObject('newsletterTile', 'Newsletter box'),
  ],
)

export const signupSection = pageSection(
  'signup',
  'Newsletter signup (every page)',
  '',
  [
    headingField('Shown in the empty email box, e.g. “Your email”.', 'placeholder', 'Email box: prompt'),
    buttonField(),
    // (2026-11-30, at the user's word) the question of which describes the
    // subscriber is gone from every form: kept, hidden, with its words
    retired(headingField('In the footer, under the email box.', 'audienceQuestion', 'Question')),
    retired(headingField('Marks the subscriber as working in a practice.', 'practiceOption', 'First choice')),
    retired(headingField('Marks the subscriber as selling to practices.', 'vendorOption', 'Second choice')),
    // (2026-11-30) what a visitor signs up to, under every newsletter form,
    // with the link to the privacy notice; and the newsletter's own dialog
    textField('Under every newsletter form: who sends it, how often, and that they can leave. The privacy link follows it.', 'note', 'Line under the form', 2),
    buttonField(undefined, 'privacyLink', 'Privacy link text'),
    hrefField(undefined, 'privacyHref', 'Privacy link'),
    buttonField('Opens the newsletter’s sign-up dialog, e.g. on a newsletter issue’s page.', 'joinButton', 'Join button'),
    headingField(undefined, 'dialogHeading', 'Dialog: heading'),
    textField(undefined, 'dialogText', 'Dialog: text', 2),
  ],
)

export const footerSection = pageSection(
  'footer',
  'Footer (every page)',
  'Add ↗ after a link’s words to mark a link to another website.',
  [
    headingField(undefined, 'servicesTitle', 'First column title'),
    linksField('servicesLinks', 'First column links'),
    headingField(undefined, 'resourcesTitle', 'Second column title'),
    linksField('resourcesLinks', 'Second column links'),
    headingField(undefined, 'companyTitle', 'Third column title'),
    linksField('companyLinks', 'Third column links'),
    taglineField(undefined, 'signupTagline', 'Newsletter: tagline'),
    headingField(undefined, 'signupHeading', 'Newsletter: heading'),
    headingField(undefined, 'contactTitle', 'Contact column title'),
    defineField({name: 'email', title: 'Email address', type: 'string', validation: (rule) => rule.email()}),
    // the telephone number, taken off the site on 2026-11-30: hidden
    retired(defineField({name: 'phone', title: 'Phone', type: 'string'})),
    headingField(undefined, 'callLabel', 'Call link text'),
    hrefField(undefined, 'callHref', 'Call link'),
    hrefField('', 'linkedin', 'LinkedIn'),
    hrefField('', 'instagram', 'Instagram'),
    hrefField('', 'youtube', 'YouTube'),
  ],
)

export const bookingSection = pageSection(
  'booking',
  'Free call booking (every page)',
  'With a booking page link, the booking buttons open it, and the calendar and its words below are not shown.',
  [
    hrefField('E.g. a Google Calendar or Calendly booking page; it opens in a new tab. Leave empty to use the calendar below.', 'link', 'Booking page link'),
    buttonField('The button held at the foot of the screen on the service pages.', 'floatLabel', 'Floating button text'),
    buttonField('Wherever the free call is offered: after the questions, on the Contact page’s pass, in the folders.', 'faqLabel', 'Free call button text'),
    imageField('The small photo in the booking buttons.', 'photo', 'Portrait'),
    taglineField(undefined, 'label', 'Tagline'),
    headingField(undefined, 'title', 'Heading'),
    textField(undefined, 'note', 'Text', 3),
    defineField({
      name: 'slots',
      title: 'Times',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'bookingSlot',
          title: 'Time',
          components: {item: BlockItem},
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', description: 'E.g. “Morning”.'}),
            defineField({name: 'time', title: 'Hours', type: 'string', description: 'E.g. “10:00–12:00”.'}),
          ],
          preview: {select: {title: 'name', subtitle: 'time'}},
        }),
      ],
    }),
    headingField('Before a time is chosen.', 'summary', 'Prompt'),
    buttonField(),
    textField('Shown once a date is requested.', 'done', 'Thank-you message', 2),
  ],
)

/** The closing call to action's additions: where its button leads, and the software marks in its tiles */
export const closingCtaExtras = [
  hrefField('E.g. /stack-diagnostic.', 'primaryHref', 'Button link'),
  defineField({
    name: 'marks',
    title: 'Software logos',
    type: 'array',
    description: 'Square, on a transparent background. Six to eight stand round the heading, one each; more take turns. Phones and tablets show four at a time.',
    validation: (rule) => rule.min(6).warning('Six logos or more: fewer repeat.'),
    of: [
      defineArrayMember({
        type: 'object',
        name: 'ctaMark',
        title: 'Logo',
        fields: [imageField()],
        preview: {select: {media: 'image', title: 'image.alt'}, prepare: ({media, title}) => ({media, title: title || 'Logo'})},
      }),
    ],
  }),
]

