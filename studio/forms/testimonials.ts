import type {ClientForm} from '@stasiosdesign/sanity-cms'

/* The Google Form “ADDD General Testimonials Form” (June 2026), its words and their order as they
   were there; what was answered in it came across too (30 December 2026).
   Filled in once for each testimonial. */

export const testimonials: ClientForm = {
  id: 'testimonials',
  title: 'ADDD General Testimonials Form',
  intro:
    'This form is for short, general testimonials from anyone you have worked with. We can use them in key areas across the site to build credibility.',
  several: true,
  linkOnly: true,
  sections: [
    {
      questions: [
        {
          id: 'full-name',
          kind: 'text',
          label: 'Full Name',
          help: 'Name of the person who gave the testimonial.',
        },
        {
          id: 'job-title',
          kind: 'text',
          label: 'Job title',
          help: 'Their role at the time of the work.',
        },
        {
          id: 'company',
          kind: 'text',
          label: 'Company',
          help: 'The client organisation or practice name.',
        },
        {
          id: 'profile-image',
          kind: 'files',
          label: 'Profile image',
          help: 'Upload a headshot if we have permission to use one.',
        },
        {
          id: 'quote',
          kind: 'long',
          label: 'Testimonial quote',
          help: 'Paste the testimonial as provided, or add the best available version.',
        },
        {id: 'other', kind: 'long', label: 'Other', help: 'Any Other info'},
      ],
      notes: [{title: 'Thank You,', after: 'other'}],
    },
  ],
}
