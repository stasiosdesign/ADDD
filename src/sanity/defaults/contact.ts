/* The Contact page's own words (src/pages/contact.astro), as the Contact page
   document is shaped (studio/schemaTypes/pages/contact.ts): the pass on the
   lanyard and the enquiry form, its labels, prompts, topics and messages
   (since 2026-11-16). */
export const contactPage = {
  seo: {
    title: 'Contact — ADDD',
    description: 'Send ADDD an enquiry about technology, workflows or software in your architecture practice, and tell us what you need.',
  },
  hero: {
    // the two rows' headings (2026-11-16): Allister's details, and the form
    contactHeading: 'Contact',
    email: 'allister@addd.io',
    button: 'Send enquiry',
  },
  // the pass on the lanyard: its label, Allister's portrait, name and role,
  // and the label over his email (hero.email; his telephone number was
  // taken off the site on 2026-11-30);
  // its button is the free call's (the Home page's Booking section)
  pass: {
    label: 'ADDD Pass',
    portrait: { path: '/assets/images/allister-headshot-bw-crop.webp', alt: '', width: 560, height: 700 },
    name: 'Allister Lewis',
    role: 'Architect & technology strategist',
    emailLabel: 'Email',
  },
  // the enquiry form: each field's label, the words in it before anything
  // is typed and what it says when it is missed; what an enquiry can be
  // about; and the messages the form gives ({n} a number, {email} the
  // address on the pass)
  form: {
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    nameError: 'Please enter your name.',
    emailLabel: 'Email',
    emailPlaceholder: 'you@practice.com',
    emailError: 'Please enter a valid email address.',
    topicLabel: 'What is your enquiry about?',
    topicPlaceholder: 'Select an option',
    topics: ['Workflow Workshop', 'Early Stage Design', 'Technology Blueprint', 'Ongoing Advisory', 'Software & Licensing Audit', 'AEC Tech Partners', 'Reports and research', 'Something else'],
    topicError: 'Please choose what your enquiry is about.',
    messageLabel: 'Message',
    messagePlaceholder: 'Tell us more about your enquiry',
    messageError: 'Please add a short message.',
    oneError: 'One field needs your attention.',
    manyErrors: '{n} fields need your attention.',
    notConnected: 'Thank you. The form isn’t connected yet, so nothing has been sent: please email {email} and we’ll reply.',
    sending: 'Sending…',
    sent: 'Thank you. Your enquiry has been sent, and we’ll be in touch soon.',
    failed: 'Sorry, that didn’t go through. Please try again, or email {email}.',
    // reached from an AEC Tech Partners button: the topic it chooses, and
    // the message's opening line, for a partnership in general or a named
    // one ({offer} its name)
    partnerTopic: 'AEC Tech Partners',
    partnerMessage: 'I’d like to discuss a partnership with ADDD.',
    offerMessage: 'I’m interested in: {offer}.',
  },
};

// The form's messages that every enquiry form on the site reads (the
// Contact page's and the Technology Blueprint's, enquiry-form.js), from
// this document's form section, so they are written once in the Studio
export const FORM_MESSAGES = ["oneError", "manyErrors", "notConnected", "sending", "sent", "failed"] as const;
