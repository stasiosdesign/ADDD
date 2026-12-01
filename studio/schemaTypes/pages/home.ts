import {defineArrayMember, defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'
import {buttonField, headingField, hrefField, imageField, itemsField, leadField, linesField, pageSection, retired, sectionHead, seoSection, taglineField, textField, counted} from '../shared/fields'
import {bookingSection, closingCtaExtras, footerSection, navSection, signupSection} from './site-wide'

/* The Home page, one section per part of the page, in the order the page
   shows them (src/pages/index.astro; the page's own words in
   src/sanity/defaults/home.ts). The hero's pattern stays in the site's
   code. A singleton with the fixed ID "homePage".

   Since 2026-11-16 it also holds what every page shares (./site-wide.ts):
   the navigation, the newsletter signup, the footer and the free call's
   booking, after the closing call to action. */

// The approach steps, the cost cards and the route cards are drawn by the
// page in a fixed number of places, so their lists keep their length
const FIXED = {disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy']} as const

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  icon: HomeIcon,
  fields: [
    seoSection(),
    // The other pages' opening (heroSection), with the headline's changing
    // word (src/components/Hero.astro) after the headline
    pageSection('hero', 'Opening', '', [
      taglineField(),
      textField('Press Enter to start line two.', 'heading', 'Heading', 2),
      linesField('headingWords', 'Changing words', 'One per line. The first is the word in the heading that changes, written exactly as it is there.'),
      leadField(),
      buttonField(undefined, 'primaryButton', 'Main button text'),
      hrefField(undefined, 'primaryHref', 'Main button link'),
      buttonField(undefined, 'secondaryButton', 'Second button text'),
      hrefField(undefined, 'secondaryHref', 'Second button link'),
      counted(linesField('fieldWords', 'Words over the pattern'), 10, 10, 'Ten words, each in its own place on the pattern; phones show the first six. Short words read best.'),
      counted(linesField('screenWords', 'Loading animation words'), 10, 10, 'Ten words across the lower half of the screen, shown only while the page first loads. Short words read best.'),
      textField('The words the pattern is made of, separated by ·. Also behind the loading animation.', 'fieldText', 'Pattern text', 3),
    ]),
    pageSection('logos', 'Logo strip', '', [
      textField('Press Enter to start line two.', 'title', 'Heading', 2),
      defineField({
        name: 'clients',
        title: 'Logos',
        type: 'array',
        description: 'The clients whose logos show, in order. Alternate wide and compact logos.',
        of: [defineArrayMember({type: 'reference', to: [{type: 'client'}]})],
        options: {sortable: true},
      }),
    ]),
    pageSection('approach', 'Approach', '', [
      leadField(undefined, 'statement', 'Statement', 4),
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
      // Six logos, one to each of the six places round the statement
      // (2026-12-01, at the user's word: until then they took turns in the
      // places): left top, middle and foot, then right top, middle and
      // foot. A logo left without a picture is a plain dark square.
      defineField({
        name: 'marks',
        title: 'Software logos',
        type: 'array',
        description: 'Six, one for each place round the statement: the first three down the left (top, middle, foot), the last three down the right. A logo without a picture shows as a plain square.',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'statementMark',
            title: 'Logo',
            fields: [imageField('Shown on a dark square. A white or light logo on a transparent ground reads best.')],
            preview: {select: {media: 'image', title: 'image.alt'}, prepare: ({media, title}) => ({media, title: title || (media ? 'Logo' : 'Empty square')})},
          }),
        ],
        validation: (rule) => rule.custom((marks?: unknown[]) => (marks?.length ?? 0) === 6 || 'Six logos, one for each place round the statement.'),
      }),
      // the steps under the statement, a section of their own since
      // 2026-12-01 (How we work, below); kept here, hidden, for the code on main
      retired(headingField()),
      retired(itemsField('steps', 'Steps', 'step')),
    ]),
    // (2026-12-01, at the user's word) the three steps under the statement,
    // a part of the page of its own, taken out of the Approach section
    pageSection('howWeWork', 'How we work', '', [
      headingField(),
      itemsField('steps', 'Steps', 'step'),
    ]),
    pageSection('cost', 'What costs you time', '', [
      headingField(),
      // the standfirst and the tagline, not shown by the page
      retired(leadField()),
      retired(taglineField()),
      itemsField('cards', 'Cards', 'tile'),
    ]),
    pageSection('routes', 'Services', '', [
      headingField(),
      // the standfirst and the tagline, not shown by the folders' deck
      retired(leadField()),
      retired(taglineField()),
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
      // the word before each folder's number, taken out 2026-11-30 (the large number says it)
      retired(headingField('On each folder, e.g. “Service” in “Service N°01”.', 'label', 'Word before the number')),
      headingField('At the foot of each folder, e.g. “View service”.', 'go', 'Folder link text'),
      itemsField('cards', 'Folders', 'routeCard'),
    ]),
    pageSection('testimonials', 'Testimonials', '', [
      // the heading, not shown: the slider opens on the quotes
      retired(headingField()),
      itemsField('items', 'Quotes', 'quote'),
    ]),
    pageSection('credentials', 'Credentials', '', [
      taglineField(),
      headingField(),
      textField(),
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
      imageField('The tall photograph on the left.'),
      // (2026-11-30) a second photograph, smaller, under the words
      imageField('A second photograph of Allister, smaller, under the words: ideally a wider view.', 'imageSecond', 'Second picture'),
    ]),
    pageSection('fit', 'Questions and answers', '', [
      headingField(undefined, 'faqHeading', 'Heading'),
      // every question in one list (2026-11-30), each answered in text or
      // in points; until then the first two were fields of their own,
      // answered in points, and the rest a list of their own
      itemsField('faq', 'Questions', 'faqItem', 'Each answered in text, or in points. The first answered in points is marked with filled squares, the next with open ones.'),
      retired(headingField(undefined, 'forQuestion', 'First question')),
      retired(linesField('forItems', 'First answer')),
      retired(headingField(undefined, 'notQuestion', 'Second question')),
      retired(linesField('notItems', 'Second answer')),
      retired(itemsField('questions', 'More questions', 'faqItem')),
      // the comparison the questions replaced: no longer shown, kept while
      // the live site still reads them
      ...sectionHead().map(retired),
      retired(headingField(undefined, 'forTitle', 'Left title')),
      retired(headingField(undefined, 'notTitle', 'Right title')),
    ]),
    pageSection('research', 'Reports & Guides', 'The cards show the six newest reports.', [
      textField('Press Enter to start line two.', 'heading', 'Heading', 2),
      buttonField('Leads to the Reports & Guides page.', 'allButton', 'Button: every report'),
      // the standfirst, no longer shown (2026-11-05), and a signup's words:
      // the signup is the Newsletter signup section's (the footer's)
      retired(leadField()),
      retired(taglineField(undefined, 'signupTagline', 'Signup tagline')),
      retired(headingField(undefined, 'signupHeading', 'Signup heading')),
    ]),
    pageSection('closingCta', 'Closing section (most pages)', 'The last section, just before the footer.', [
      // the label on the left, no longer shown (2026-11-04); kept so the
      // code on main can still read it, hidden from the form
      retired(taglineField(undefined, 'label', 'Label')),
      headingField(),
      buttonField(undefined, 'primaryButton', 'Button text'),
      // the second button, no longer shown (one button since 2026-11-16)
      retired(buttonField(undefined, 'secondaryButton', 'Second button label')),
      ...closingCtaExtras,
    ]),
    navSection,
    signupSection,
    footerSection,
    bookingSection,
  ],
  preview: {prepare: () => ({title: 'Home page'})},
})

// Lists the page draws in a fixed number of places keep their length
for (const section of ['howWeWork', 'cost', 'routes']) {
  const field = homePage.fields.find((f) => f.name === section) as {fields?: {name: string; options?: object}[]} | undefined
  const list = field?.fields?.find((f) => f.name === 'steps' || f.name === 'cards')
  if (list) list.options = {...list.options, ...FIXED}
}
