/* /sanity/submissions (2026-12-07): what people sent through the site's
   enquiry forms, for the Studio's Submissions section (the CMS package's
   SubmissionsPane, switched on in studio/project.ts, `submissions`). The
   package's README, "What a website must provide", is the contract; the
   reading is src/sanity/submissions-map.ts.

   Read-only. It reads Formspark's API (https://documentation.formspark.io/api/,
   GET /forms/{id}/submissions: newest first, spam and deleted ones left out)
   with a key that never leaves the server (FORMSPARK_API_TOKEN, staging
   only), and answers only the Studio: its origins, and an editor whose
   Sanity session is a member of the project. It never writes, answers or
   deletes anything in Formspark, and logs no one's details.

   Formspark's API answers only for an upgraded workspace (a one-off
   payment); until then the section says so. Without the key it says
   "not connected". Answers are kept a minute on this server, by question,
   so moving about the section asks Formspark little. */
import type { APIRoute } from 'astro';
import { FORMSPARK_API_TOKEN } from 'astro:env/server';
import { projectId } from './client';
import { FORMS, pageOf, problemOf, questionOf, type Question, type Submission } from './submissions-map';

const ALLOWED_ORIGINS = new Set(['https://addd.sanity.studio', 'http://localhost:3333']);
const API = 'https://api.formspark.io/public/v1';
// The Formspark form both enquiry forms post to (FORMS_ENDPOINT in Vercel): an ID, not a secret
const FORMSPARK_FORM = '5mH7W2tJ4';
const SOURCE = 'Formspark';
const CACHE_MS = 60_000;
/** Submissions an answer aims for */
const PAGE = 25;
/** Formspark pages one answer may read when it keeps only one of the forms */
const MAX_READS = 3;

const headers = (origin: string | null) => ({
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
  ...(origin && ALLOWED_ORIGINS.has(origin)
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'accept, authorization', 'Access-Control-Allow-Methods': 'GET, OPTIONS' }
    : {}),
});
const json = (body: unknown, status: number, origin: string | null) => new Response(JSON.stringify(body), { status, headers: headers(origin) });

class Problem extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** A member of the Sanity project, checked with Sanity itself: a valid session with a role in it */
async function member(header: string | null): Promise<boolean> {
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return false;
  const response = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/users/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return false;
  const me = (await response.json()) as { id?: string; role?: string; roles?: { name?: string }[] };
  return Boolean(me.id && (me.role || me.roles?.some((role) => role.name)));
}

/** One page of Formspark's submissions, newest first */
async function formspark(params: Record<string, string>) {
  const url = new URL(`${API}/forms/${FORMSPARK_FORM}/submissions`);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, { headers: { Authorization: `Bearer ${FORMSPARK_API_TOKEN}`, Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
  if (response.ok) return pageOf(await response.json());
  const problem = (await response.json().catch(() => null)) as { detail?: string; code?: string } | null;
  // the status and Formspark's own code only: never a submission's contents
  console.error('[submissions] Formspark answered', response.status, problem?.code ?? '');
  const { status, code, error } = problemOf(response.status, `${problem?.code ?? ''} ${problem?.detail ?? ''}`);
  throw new Problem(status, code, error);
}

/* A page for the Studio. All forms: one of Formspark's pages. One form:
   Formspark can't filter by the site's own `form` field, so whole pages
   are read until there are enough of that form's (or a few pages are), and
   the cursor is Formspark's own, where the last page read left off. */
async function answer({ form, search, cursor }: Question) {
  const submissions: Submission[] = [];
  let next: string | null = cursor || null;
  let reads = 0;
  do {
    const page = await formspark({ limit: String(form ? 100 : PAGE), ...(search ? { search } : {}), ...(next ? { startingAfter: next } : {}) });
    submissions.push(...(form ? page.submissions.filter((entry) => entry.form === form) : page.submissions));
    next = page.next;
    reads += 1;
  } while (form && next && submissions.length < PAGE && reads < MAX_READS);
  return { ok: true as const, forms: FORMS, submissions, next, source: SOURCE, at: new Date().toISOString() };
}

// Answers kept on this server for a minute, by question
const kept = new Map<string, { at: number; body: Awaited<ReturnType<typeof answer>> }>();

export const OPTIONS: APIRoute = ({ request: req }) => new Response(null, { status: 204, headers: headers(req.headers.get('origin')) });

export const GET: APIRoute = async ({ request: req, url }) => {
  const origin = req.headers.get('origin');
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return json({ ok: false, code: 'unauthorised', error: 'This route only serves the Studio.' }, 403, origin);
  if (!(await member(req.headers.get('authorization')))) return json({ ok: false, code: 'unauthorised', error: 'Sign in to the Studio again: your session is not a member of this project.' }, 401, origin);
  if (!FORMSPARK_API_TOKEN) {
    return json(
      { ok: false, code: 'not-connected', error: 'Formspark is not connected on this deployment yet: it needs a Formspark API key (Read submissions) in FORMSPARK_API_TOKEN, and an upgraded Formspark workspace.' },
      503,
      origin,
    );
  }
  const question = questionOf(url.searchParams);
  if (!question) return json({ ok: false, code: 'invalid', error: 'The Studio asked for something this route doesn’t answer.' }, 400, origin);
  const key = JSON.stringify(question);
  const hit = kept.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return json(hit.body, 200, origin);
  try {
    const body = await answer(question);
    kept.set(key, { at: Date.now(), body });
    if (kept.size > 100) kept.delete(kept.keys().next().value as string);
    return json(body, 200, origin);
  } catch (error) {
    if (error instanceof Problem) return json({ ok: false, code: error.code, error: error.message }, error.status, origin);
    const timedOut = (error as { name?: string })?.name === 'TimeoutError';
    console.error('[submissions]', timedOut ? 'Formspark timed out' : (error as { name?: string })?.name ?? 'error');
    return json({ ok: false, code: 'upstream', error: timedOut ? 'Formspark took too long to answer. Try again in a minute.' : 'The submissions could not be read just now. Try again in a minute.' }, 502, origin);
  }
};
