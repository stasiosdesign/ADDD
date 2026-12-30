import type {ClientForm, FormImage} from '@stasiosdesign/sanity-cms'

/* The Google Form “Page Strategy & Content Form” (June 2026), its words and their order as they
   were there; what was answered in it came across too (30 December 2026). */

const IMG_SITEMAP: FormImage = {
  src: '/static/forms/sitemap.webp',
  alt: 'The site map: Home, then the Services tab (Workshops & Audits, Technology Blueprint, Advisory), the Resources tab (Reports, Newsletter, Software Database), About, AEC Jobs and Contact',
  width: 2258,
  height: 991,
}
const IMG_LOGOS_EXAMPLE: FormImage = {
  src: '/static/forms/logos-example.webp',
  alt: 'An example of a row of client logos under the words “Trusted by over 786+ clients”',
  width: 1089,
  height: 606,
}
const IMG_REPORT_EXAMPLE: FormImage = {
  src: '/static/forms/report-example.webp',
  alt: 'An example of a report’s page: its title and summary, an email form, and a picture of its cover',
  width: 1089,
  height: 594,
}

export const pageStrategy: ClientForm = {
  id: 'page-strategy',
  title: 'Page Strategy & Content Form',
  intro: [
    'Hi Allister,',
    'We’ve now agreed on the final sitemap. This form is structured page by page, guiding you through each one and outlining the content and information I need. It will help me finalise the wireframes so we can clearly define what to include on each page before moving into the final designs. At the top of each section, I’ll explain the core function of the page to provide context.',
    'Drive File',
    'Through this form, I will link to folders within this Drive file for you to add to. Here is the overall Drive file.',
    '[Drive](https://drive.google.com/drive/folders/1gB6YBzVzZAoxjINiGXOKNgV24Wf6ZMHW?usp=sharing)',
    '',
    'Thank you.',
  ].join('\n'),
  linkOnly: true,
  sections: [
    {questions: [], notes: [{title: 'Sitemap', image: IMG_SITEMAP}]},
    {
      title: 'General website questions',
      text: 'General Info/Questions for the site',
      questions: [
        {
          id: 'contact-info',
          kind: 'text',
          label: 'Contact info',
          help: 'The site will include a contact form, but what other ways would you like people to reach you, such as your email or phone number?',
        },
      ],
      notes: [
        {
          title: 'Visual Assets',
          text: [
            'You’ve already provided some photography, which looks great. If you have any additional visual assets, please upload them to the appropriate folder here.',
            '',
            '[Visual Assets Folder](https://drive.google.com/drive/folders/1w4zdKajcKQSx7YZL4Ph8hZxEkLr0Z6GE?usp=drive_link)',
          ].join('\n'),
          after: 'contact-info',
        },
        {
          title: 'Testimonials',
          text: [
            'Please complete one testimonial form for each relevant project we can feature on the website.',
            '',
            '[Testimonial form](/form/testimonials)',
          ].join('\n'),
          after: 'contact-info',
        },
        {
          title: 'Case studies',
          text: [
            'Please complete one case study form for each relevant project we can reference on the website.',
            '',
            '[Case Studies form](/form/case-studies)',
          ].join('\n'),
          after: 'contact-info',
        },
      ],
    },
    {
      title: '1. Homepage',
      text: 'Main overview page for ADDD. Introduces the business, the core offer, key services, resources, proof, and next steps.',
      questions: [
        {
          id: 'featured-examples',
          kind: 'long',
          label: 'Featured examples',
          help: 'Are there a few client examples you would want to prioritise on the homepage?',
        },
        {
          id: 'firm-logos',
          kind: 'long',
          label: 'Firm logos/Collabs',
          help: 'The homepage will include a carousel of logos to quickly show credibility. List every firm or company you would like to feature here.',
          image: IMG_LOGOS_EXAMPLE,
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '2. Workshops & Audits page',
      text: 'Entry-level service page for practices that need a focused review of workflows, technology issues, software costs, or operational gaps.',
      questions: [
        {
          id: 'workshop-selling',
          kind: 'long',
          label: 'What are we actually selling on this page?',
          help: [
            'Is this page focused on one core workshop, or are there multiple options?',
            'For example:',
            '',
            'a lower-priced audit',
            '',
            'a core workshop',
            '',
            'a more premium workshop / advisory option',
            '',
            'It would be helpful to understand what you currently think the main options are, even if we refine the structure together later.',
          ].join('\n'),
        },
        {
          id: 'workshop-offer',
          kind: 'long',
          label: 'What is the exact workshop or audit offer in one sentence?',
          help: 'Who is it for, what are they buying, and what is the main outcome they should expect?',
        },
        {
          id: 'workshop-or-audit',
          kind: 'long',
          label: 'What is the difference between a workshop and an audit?',
          help: 'At the moment, I want to understand whether these are two separate products, different levels of the same offer, or just different ways of describing the same thing.',
        },
        {
          id: 'workshop-problem',
          kind: 'long',
          label: 'What problem does this solve for a firm?',
          help: 'What situation makes a firm think, “we need this”',
        },
        {
          id: 'workshop-page-accurate',
          kind: 'long',
          label: 'Is the current workshop page still accurate?',
          help: [
            'Does the information on the current page still apply to what firms get out of your workshops?',
            '',
            '[https://www.addd.io/products/addd-workshop](https://www.addd.io/products/addd-workshop)',
          ].join('\n'),
        },
        {
          id: 'workshop-what-happens',
          kind: 'long',
          label: 'What actually happens during the workshop or audit?',
          help: 'Please outline the main sections, discussions, exercises, or areas you typically cover.',
        },
        {
          id: 'workshop-tailored',
          kind: 'long',
          label: 'How tailored is it to each firm?',
          help: 'Do you review anything beforehand, such as their current workflows, software stack, BIM process, AI readiness, project delivery issues, team structure, or pain points?',
        },
        {
          id: 'workshop-receives',
          kind: 'long',
          label: 'What does the firm receive afterwards?',
          help: 'For example: a summary document, audit findings, recommendations, action plan, prioritised roadmap, framework, recording, or follow-up call.',
        },
        {
          id: 'workshop-benefits',
          kind: 'long',
          label: 'What are the strongest benefits to emphasise?',
          help: 'For example: clearer priorities, leadership buy-in, cost savings, workflow improvement, AI readiness, reduced project friction, better systems, or more confident decision-making.',
        },
        {
          id: 'workshop-buyer',
          kind: 'long',
          label: 'Who is the main buyer inside the firm?',
          help: 'Is this usually aimed at founders, directors, partners, operations leads, BIM/digital leads, marketing leads, or the wider senior team?',
        },
        {
          id: 'workshop-concerns',
          kind: 'long',
          label: 'What concerns might stop a firm from buying?',
          help: 'For example: price, time commitment, uncertainty around what they get, wondering if they can solve it internally, or needing wider team buy-in.',
        },
        {
          id: 'workshop-why-now',
          kind: 'long',
          label: 'What is the strongest reason a firm should buy this now rather than wait?',
          help: 'This will help me shape the urgency on the page without making it feel forced or salesy.',
        },
        {
          id: 'workshop-after-purchase',
          kind: 'long',
          label: 'What happens immediately after someone purchases?',
          help: 'Do they book a date, receive a form, schedule a call, get onboarding information, or send over materials for review?',
        },
        {
          id: 'workshop-questions',
          kind: 'long',
          label: 'What questions do firms usually ask before booking?',
          help: 'These can be used for the FAQ section and will help deal with the common doubts directly on the page.',
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '3. Technology Blueprint page',
      text: 'Core service page for ADDD’s main strategic offer. Explains the deeper diagnostic process and the roadmap clients receive.',
      questions: [
        {
          id: 'blueprint-process',
          kind: 'long',
          label: 'What does the Technology Blueprint process look like from start to finish?',
          help: [
            'A simple step-by-step outline is fine.',
            '',
            'For example: first call, discovery, interviews, analysis, recommendations, presentation, final handover.',
          ].join('\n'),
        },
        {
          id: 'blueprint-duration',
          kind: 'long',
          label: 'How long does a typical Technology Blueprint take?',
          help: 'A rough timeline is fine.',
        },
        {
          id: 'blueprint-cost',
          kind: 'long',
          label: 'How much does a Technology Blueprint typically cost?',
          help: 'This does not need to be exact, but I need to understand the usual level of investment.',
        },
        {
          id: 'blueprint-price-factors',
          kind: 'long',
          label: 'What affects the final price?',
          help: 'For example: practice size, number of offices, number of interviews, software complexity, BIM requirements, AI work, infrastructure review, or depth of implementation planning.',
        },
        {
          id: 'blueprint-minimum-price',
          kind: 'long',
          label: 'Are you happy to show a minimum price on the page?',
          help: [
            'For example: Technology Blueprint projects start from £10,000.',
            '',
            'This could help qualify serious enquiries, but it is also completely fine to keep pricing off the page',
          ].join('\n'),
        },
        {
          id: 'blueprint-receives',
          kind: 'long',
          label: 'What does the client receive at the end?',
          help: 'Please list the final outputs in simple terms.',
        },
        {
          id: 'blueprint-main-cta',
          kind: 'long',
          label: 'Main CTA',
          help: 'My recommendation is that this page should encourage people to book a call rather than buy directly, as this is a higher-value consultancy offer. If so, please set up a video call service such as Call.com or Calendly.',
        },
        {
          id: 'blueprint-questions',
          kind: 'long',
          label: 'What questions do firms usually ask before committing to a Blueprint?',
          help: 'These can become the FAQ section and help remove doubts on the page.',
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '4. ADDDvisory page',
      text: 'Ongoing support page for practices that want continued guidance after a workshop, audit, or Technology Blueprint.',
      questions: [
        {
          id: 'adddvisory-page-accurate',
          kind: 'long',
          label: 'Is the current ADDDvisory page accurate?',
          help: [
            'Please confirm whether the current page is still correct, especially the 16-week format, 3 phases, weekly sessions, 6 to 10 practice limit ect',
            ' [https://www.addd.io/adddvisory](https://www.addd.io/adddvisory)',
          ].join('\n'),
        },
        {
          id: 'adddvisory-what',
          kind: 'long',
          label: 'What exactly is ADDDvisory?',
          help: 'Please define the offer as simply as possible. Is it a 16-week guided programme, a monthly advisory offer, a cohort, a community, post-Blueprint implementation support, or a combination of these?',
        },
        {
          id: 'adddvisory-structure',
          kind: 'long',
          label: 'How does the 16-week structure work?',
          help: 'Please explain the programme from start to finish. What happens in each phase, what happens each week ect',
        },
        {
          id: 'adddvisory-includes',
          kind: 'long',
          label: 'What does a practice actually get?',
          help: 'Please list the practical things included during the programme, such as calls, workshops, reviews, templates, async support, Discord/community access, software guidance, AI input, or implementation check-ins.',
        },
        {
          id: 'adddvisory-receives',
          kind: 'long',
          label: 'What does a practice receive at the end?',
          help: 'Please list the tangible outputs. For example: workflow maps, redesigned workflow model, software recommendations, AI opportunity map, implementation roadmap, quick wins list, leadership summary, or action plan.',
        },
        {
          id: 'adddvisory-payment',
          kind: 'long',
          label: 'How does payment work?',
          help: 'Please confirm the price and payment structure. Is it paid monthly, weekly, upfront, in instalments, per person, per practice, or for the full 16-week programme?',
        },
        {id: 'adddvisory-cost', kind: 'text', label: 'How much will this cost?'},
        {id: 'adddvisory-not-included', kind: 'long', label: 'What is not included?'},
        {
          id: 'adddvisory-waitlist',
          kind: 'long',
          label: 'What information should the waitlist form capture?',
          help: 'What do you definitely need to know from someone registering interest? The form should stay short, but may need to capture firm name, role, firm size, location, main challenge ect',
        },
        {
          id: 'adddvisory-after-sign-up',
          kind: 'long',
          label: 'What happens after someone submits the form?',
          help: 'Do you have a system for nurturing people after they sign up for the waitlist?',
        },
        {
          id: 'adddvisory-practical',
          kind: 'long',
          label: 'Practical details',
          help: [
            'Please confirm (If appicable)',
            '- launch date',
            '- Cohort size',
            '- application deadline',
            '- session schedule',
            '- What platform is used.',
          ].join('\n'),
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '5. Reports Index page',
      text: 'The main function of this page is to collect emails through these lead magnets.',
      questions: [],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}, {title: 'No questions for this page'}],
    },
    {
      title: '6. Report Template page',
      text: 'CMS template for each individual report, including the report summary, content, download route, and related CTA.',
      questions: [
        {
          id: 'report-images',
          kind: 'long',
          label: 'Images',
          help: [
            'This will be a page outlining the report they will receive. To make these more attractive, some additional imagery would be helpful. Please add this for each report in this folder. It doesn’t need to be posters, simple screenshots from inside the reports are perfect, as most of the text will be on the page.',
            '',
            '[Folder](https://drive.google.com/drive/folders/1Wf2D6boBDvh5PYqRruxwkgMvFfeMZqWi?usp=sharing)',
          ].join('\n'),
          image: IMG_REPORT_EXAMPLE,
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '7. Newsletter Index page',
      text: 'Archive page for ADDD’s newsletter content and previous issues.',
      questions: [],
      notes: [
        {
          title: 'Newsletter source',
          text: 'I will need to integrate Beehiiv with Webflow so that new sign-ups are automatically added and newsletter content written in Beehiiv can be published on Webflow. Please provide the appropriate access to your Beehiiv backend so I can set up this integration, or we can do it together on a call.',
        },
      ],
    },
    {
      title: '8. Newsletter Template page',
      text: 'CMS template for each individual newsletter issue, making each post easy to read and share. This data will be pulled from Beehiiv to minimise the need for manual data entry.',
      questions: [],
      notes: [{title: 'No questions for this page'}],
    },
    {
      title: '9. About page',
      text: 'To turn your personal credibility into commercial trust for ADDD’s services.',
      questions: [
        {
          id: 'about-why-addd',
          kind: 'long',
          label:
            'What did you keep seeing inside architecture practices that made ADDD need to exist?',
          help: 'Think less about your career history and more about the recurring problem or frustration that made you start this work.',
        },
        {
          id: 'about-why-you',
          kind: 'long',
          label: 'Why are you the right person to diagnose these problems?',
          help: 'Which parts of your background matter most: architecture, BIM, software, product management, AI, workflows, research, implementation, or something else?',
        },
        {
          id: 'about-director-trust',
          kind: 'long',
          label:
            'What should a practice director trust you to see that they might miss internally?',
        },
        {
          id: 'about-credibility',
          kind: 'long',
          label: 'Which credibility signals should be prominent?',
          help: 'For example: ARB registration, 25 years’ experience, BIM background, software/product experience, past clients, speaking, newsletter, database, reports, or specific client outcomes.',
        },
      ],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}],
    },
    {
      title: '10. Contact page',
      text: 'Main enquiry page for booking a call, sending a message, or starting a new business conversation.',
      questions: [],
      notes: [{title: 'Sitemap', image: IMG_SITEMAP}, {title: 'No questions for this page'}],
    },
  ],
}
