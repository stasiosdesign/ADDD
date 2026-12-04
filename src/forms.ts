/*
  How the enquiry forms are sent. Since 2026-12-04 FORMS_ENDPOINT is set in
  Vercel (Formspark), so deployed builds post to /api/enquiry. With no
  platform set (FORMS_ENDPOINT, api/enquiry.js: a local copy), "Send
  enquiry" opens the visitor's own email app, addressed to ADDD, with what
  they wrote filled in (enquiry-form.js, data-delivery="email"), and the form
  says so beside its button. Once FORMS_ENDPOINT is set in Vercel and the
  site rebuilt, the same forms post to /api/enquiry instead: nothing else
  changes. README, "Forms".
*/
export const ENQUIRY_BY_EMAIL = !process.env.FORMS_ENDPOINT;

/** The line beside the button while the forms open an email */
export const EMAIL_NOTE = "Sending opens your email app with your enquiry written out, ready to send.";
