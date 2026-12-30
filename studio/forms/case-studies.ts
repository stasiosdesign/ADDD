import type {ClientForm} from '@stasiosdesign/sanity-cms'

/* The Google Form “ADDD Case Studies Form” (June 2026), its words and their order as they
   were there; what was answered in it came across too (30 December 2026).
   Filled in once for each case study. */

export const caseStudies: ClientForm = {
  id: 'case-studies',
  title: 'ADDD Case Studies Form',
  intro: [
    'Please use this form to share information about the firms you have worked with.',
    'Complete one form for each case study you would like to feature on the site.',
  ].join('\n'),
  several: true,
  linkOnly: true,
  sections: [
    {
      questions: [
        {id: 'client-name', kind: 'text', label: 'Client / Practice name'},
        {
          id: 'type-of-work',
          kind: 'one',
          label: 'Which type of ADDD work was this?',
          options: [
            'Workshop',
            'Audit',
            'Technology Blueprint',
            'Speaking / training session',
            'Consultation',
          ],
          other: true,
        },
        {id: 'problem', kind: 'long', label: 'What problem did they come to you with?'},
        {id: 'what-you-did', kind: 'long', label: 'What did you do to help them?'},
        {
          id: 'what-changed',
          kind: 'long',
          label: 'What changed as a result?',
          help: 'Metrics are great if you have them, but qualitative data and reasoning are just as valuable.',
        },
        {
          id: 'what-changed-2',
          kind: 'long',
          label: 'What changed as a result?',
          help: 'Metrics are great if you have them, but qualitative data and reasoning are just as valuable.',
        },
      ],
      notes: [
        {
          title: 'Add Images',
          text: [
            'If available, please create a folder for this case study and add it below. Name the folder after the client or project. Upload any relevant images, screenshots, diagrams, reports, slides, logos, workshop photos, or documents.',
            '[Folder](https://drive.google.com/drive/folders/1wiN7_XwZL7j5sKJoXSHaeTy7B5SK23kf?usp=sharing)',
          ].join('\n'),
          after: 'what-changed-2',
        },
      ],
    },
  ],
}
