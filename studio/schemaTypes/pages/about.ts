import {defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'
import {buttonField, headingField, hrefField, imageField, itemsField, leadField, pageSection, sectionHead, taglineField, textField, seoSection} from '../shared/fields'

/* The About page, one section per part of the page, in the order the page
   shows them (src/pages/about.astro; the page's own words in
   src/sanity/defaults/about.ts). Where every button and card link leads
   stays in the site's code. A singleton with the fixed ID "aboutPage". */
export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  icon: UserIcon,
  fields: [
    seoSection(),
    pageSection('hero', 'Opening', '', [
      headingField(),
      leadField(),
      buttonField(undefined, 'primaryButton', 'Main button text'),
      hrefField(undefined, 'primaryHref', 'Main button link'),
      buttonField(undefined, 'secondaryButton', 'Second button text'),
      hrefField(undefined, 'secondaryHref', 'Second button link'),
    ]),
    pageSection('foundation', 'Why we exist', '', [
      taglineField(),
      leadField(undefined, 'statement', 'Statement', 4),
      buttonField(undefined, 'primaryButton', 'Main button text'),
      hrefField(undefined, 'primaryHref', 'Main button link'),
      buttonField(undefined, 'secondaryButton', 'Second button text'),
      hrefField(undefined, 'secondaryHref', 'Second button link'),
    ]),
    pageSection('perspective', 'What we do', '', [
      ...sectionHead(),
      itemsField('tiles', 'Cards', 'tile'),
    ]),
    pageSection('validation', 'Founder', '', [
      taglineField(),
      headingField(),
      imageField(undefined, 'image1', 'First picture'),
      imageField(undefined, 'image2', 'Second picture'),
      textField(),
      buttonField(),
      hrefField(undefined, 'buttonHref', 'Button link'),
    ]),
  ],
  preview: {prepare: () => ({title: 'About page'})},
})
