import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'
import {buttonField, headingField, hrefField, imageField, itemsField, leadField, linesField, pageSection, retired, sectionHead, taglineField, textField, seoSection} from '../shared/fields'

/* The About page, one section per part of the page, in the order the page
   shows them (src/pages/about.astro; the page's own words in
   src/sanity/defaults/about.ts). A singleton with the fixed ID "aboutPage".

   (2026-11-30) The page redesigned around Allister's copy of 26 Nov 2026:
   the opening and its photograph, the founder, why ADDD exists, what it
   does and how it stays independent, then the newsletter. The sections of
   the page before it (Why we exist as it was, What Allister sees,
   Validation) are retired: hidden here, their words kept in the datasets.
   The testimonials are the Home page's (one edit changes every page). */
export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  icon: UserIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      taglineField(),
      headingField(),
      leadField(),
      buttonField(undefined, 'primaryButton', 'Main button text'),
      hrefField(undefined, 'primaryHref', 'Main button link'),
      buttonField(undefined, 'secondaryButton', 'Second button text'),
      hrefField(undefined, 'secondaryHref', 'Second button link'),
      imageField('The wide photograph under the opening.', 'image', 'Photograph'),
      defineField({name: 'caption', title: 'Caption', type: 'string', description: 'Under the photograph.'}),
    ]),
    pageSection('founder', 'Founder', '', [
      taglineField(),
      headingField(undefined, 'heading', 'Name'),
      imageField('Beside the story.', 'image', 'Portrait'),
      leadField('The first line, larger.', 'lede', 'Lead line', 2),
      textField('One paragraph per line.', 'text', 'Story', 6),
      linesField('facts', 'Facts', 'One per line: “Label — value”, e.g. “Founded ADDD — 2022”.'),
      buttonField(undefined, 'linkLabel', 'Link text'),
      hrefField(undefined, 'linkHref', 'Link'),
    ]),
    pageSection('reason', 'Why we exist', '', [
      taglineField(),
      leadField('Set large on the dark band.', 'statement', 'Statement', 2),
      textField('Under it; one paragraph per line.', 'text', 'Text', 6),
    ]),
    pageSection('work', 'What we do', '', [
      taglineField(),
      headingField(),
      itemsField('paths', 'Who it is for', 'tile', 'One card each: who it is for (tagline), what ADDD does for them, and where its link leads.'),
      // (2026-12-07) the "Independent by design" box, taken off the page
      // at the user's word: hidden, its words kept in the datasets
      retired(taglineField(undefined, 'principlesTagline', 'Independence: tagline')),
      retired(linesField('principles', 'Independence', 'One principle per line.')),
    ]),
    pageSection('stay', 'Stay in touch', '', [taglineField(), headingField(), textField(undefined, 'text', 'Text', 2)]),

    // The page before the redesign (until 2026-11-30): kept, hidden
    retired(
      pageSection('foundation', 'Why we exist (before)', '', [
        taglineField(),
        leadField(undefined, 'statement', 'Statement', 4),
        buttonField(undefined, 'primaryButton', 'Main button text'),
        hrefField(undefined, 'primaryHref', 'Main button link'),
        buttonField(undefined, 'secondaryButton', 'Second button text'),
        hrefField(undefined, 'secondaryHref', 'Second button link'),
      ]),
    ),
    retired(pageSection('perspective', 'What Allister sees (before)', '', [...sectionHead(), itemsField('tiles', 'Cards', 'tile')])),
    retired(
      pageSection('validation', 'Validation (before)', '', [
        taglineField(),
        headingField(),
        imageField(undefined, 'image1', 'First picture'),
        imageField(undefined, 'image2', 'Second picture'),
        textField(),
        buttonField(),
        hrefField(undefined, 'buttonHref', 'Button link'),
      ]),
    ),
  ],
  preview: {prepare: () => ({title: 'About page'})},
})
