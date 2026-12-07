/* The submissions route's reading (src/sanity/submissions.ts): the Studio's
   question, and Formspark's submissions laid out for the Studio's
   Submissions section (the CMS package's contract, `SubmissionsPage` in
   `@stasiosdesign/sanity-cms/protocol`, repeated here because the site
   doesn't install the package). Pure, so it is tested on its own
   (test/submissions.test.mjs).

   Both enquiry forms post to one Formspark form through api/enquiry.js,
   which sends {form, name, email, topic, message, consent, page, site,
   submittedAt}; `form` says which of the site's forms it was. */

export type FieldKind = 'text' | 'long' | 'email' | 'phone' | 'url' | 'page' | 'yes-no';
export type Field = { name: string; label: string; value: string; kind: FieldKind };
export type Submission = { id: string; form: string; at: string; from: string; email?: string; summary?: string; fields: Field[] };

/** The site's forms, as api/enquiry.js names them (FORMS there), and as an editor knows them */
export const FORMS = [
  { id: 'contact', label: 'Contact page' },
  { id: 'blueprint', label: 'Technology Blueprint' },
];

/** The fields an editor reads, in this order, labelled as on the pages (src/sanity/defaults/contact.ts, blueprint.ts) */
const FIELDS: Record<string, { label: string; kind: FieldKind }> = {
  name: { label: 'Name', kind: 'text' },
  email: { label: 'Email', kind: 'email' },
  topic: { label: 'Enquiry about', kind: 'text' },
  message: { label: 'Message', kind: 'long' },
  consent: { label: 'Agreed to the privacy policy', kind: 'yes-no' },
  page: { label: 'Sent from', kind: 'page' },
};
/** What api/enquiry.js adds for the platform, not for an editor */
const HIDDEN = new Set(['form', 'site', 'submittedAt']);

export const SEARCH_MAX = 256;
const CURSOR = /^[\x21-\x7e]{1,500}$/;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

export type Question = { form: string; search: string; cursor: string };

/** The Studio's question, read strictly: a known form, a search the platform takes, an opaque cursor */
export function questionOf(query: URLSearchParams): Question | null {
  const form = query.get('form') ?? '';
  const search = (query.get('search') ?? '').trim();
  const cursor = query.get('cursor') ?? '';
  if (form && !FORMS.some((entry) => entry.id === form)) return null;
  if (search.length > SEARCH_MAX) return null;
  if (cursor && !CURSOR.test(cursor)) return null;
  return { form, search, cursor };
}

const text = (value: unknown) =>
  typeof value === 'string' ? value : typeof value === 'number' || typeof value === 'boolean' ? String(value) : value === null || value === undefined ? '' : JSON.stringify(value);

/** A field's own name as words, for one the site doesn't know: "companyName" → "Company name" */
export function labelOf(name: string): string {
  const words = name
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : name;
}

/** One of Formspark's submissions ({id, formId, data, createdAt}) as the Studio shows it; null when it isn't one */
export function submissionOf(raw: unknown): Submission | null {
  const entry = raw as { id?: unknown; data?: unknown; createdAt?: unknown } | null;
  if (!entry || typeof entry.id !== 'string' || typeof entry.createdAt !== 'string' || Number.isNaN(Date.parse(entry.createdAt))) return null;
  const data = entry.data && typeof entry.data === 'object' ? (entry.data as Record<string, unknown>) : {};
  const known = Object.keys(FIELDS).filter((name) => Object.hasOwn(data, name));
  const others = Object.keys(data).filter((name) => !Object.hasOwn(FIELDS, name) && !HIDDEN.has(name) && !name.startsWith('_'));
  const fields: Field[] = [
    ...known.map((name) => ({ name, ...FIELDS[name], value: text(data[name]) })),
    ...others.map((name) => ({ name, label: labelOf(name), kind: 'text' as const, value: text(data[name]) })),
  ];
  const name = text(data.name).trim();
  const email = text(data.email).trim();
  const message = text(data.message).trim();
  const form = text(data.form);
  return {
    id: entry.id,
    form: FORMS.some((known) => known.id === form) ? form : '',
    at: new Date(entry.createdAt).toISOString(),
    from: name || email,
    ...(EMAIL.test(email) ? { email } : {}),
    // the start of the message, its lines run together, as a mail app's preview
    ...(message ? { summary: message.replace(/\s+/g, ' ').slice(0, 160) } : {}),
    fields,
  };
}

/** One of Formspark's pages: its submissions as the Studio shows them, and where the next page starts */
export function pageOf(body: unknown): { submissions: Submission[]; next: string | null } {
  const page = (body ?? {}) as { data?: unknown; hasMore?: unknown; nextCursor?: unknown };
  const submissions = (Array.isArray(page.data) ? page.data : []).map(submissionOf).filter((entry): entry is Submission => entry !== null);
  const next = page.hasMore === true && typeof page.nextCursor === 'string' && page.nextCursor ? page.nextCursor : null;
  return { submissions, next };
}

/** Formspark's refusal (problem+json: status, code, detail) as the Studio's kind of problem */
export function problemOf(status: number, detail: string): { status: number; code: 'not-connected' | 'needs-upgrade' | 'upstream'; error: string } {
  if (status === 401) return { status: 502, code: 'not-connected', error: 'Formspark refused the API key: it may have expired or been deleted. A new one goes in FORMSPARK_API_TOKEN (Vercel, Settings, Environment Variables, Preview).' };
  if (status === 403 && /scope/i.test(detail)) return { status: 502, code: 'not-connected', error: 'The Formspark API key can’t read submissions: it needs the “Read submissions” permission.' };
  if (status === 403)
    return {
      status: 502,
      code: 'needs-upgrade',
      error: 'Formspark lets the API read submissions only on an upgraded workspace. Once the ADDD workspace is upgraded in Formspark, they appear here: nothing else needs changing.',
    };
  if (status === 404) return { status: 502, code: 'upstream', error: 'Formspark doesn’t know the form the site sends to. Check the form’s ID in src/sanity/submissions.ts.' };
  if (status === 429) return { status: 503, code: 'upstream', error: 'Formspark is asking for fewer requests just now. Try again in a minute.' };
  return { status: 502, code: 'upstream', error: 'Formspark couldn’t be read just now. Try again in a minute.' };
}
