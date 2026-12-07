/* /sanity/analytics (2026-12-07): the live site's visitors, for the Studio's
   Analytics section (the CMS package's AnalyticsPane, switched on in
   studio/project.ts, `analytics`). The package's README, "What a website
   must provide", is the contract; its types are `AnalyticsReport` in
   `@stasiosdesign/sanity-cms/protocol`, repeated here because the site
   doesn't install the package.

   Read-only. It reads Vercel Web Analytics' query API
   (https://vercel.com/docs/analytics/web-analytics-api) with a Vercel token
   that never leaves the server (VERCEL_ANALYTICS_TOKEN, staging only), and
   answers only the Studio: its origins, and an editor whose Sanity session
   is a member of the project. Web Analytics counts without cookies and
   keeps no personal data.

   The Hobby plan keeps 30 days and has no UTM breakdowns, so neither is
   offered. Each answer is kept for five minutes on this server, so the
   Studio's visits ask Vercel little (ten requests a fresh answer). */
import type { APIRoute } from 'astro';
import { VERCEL_ANALYTICS_TOKEN } from 'astro:env/server';
import { DIMENSIONS, filterOf, HISTORY_DAYS, periodOf, RouteError, type Dimension } from './analytics-query';
import { projectId } from './client';

const ALLOWED_ORIGINS = new Set(['https://addd.sanity.studio', 'http://localhost:3333']);
const API = 'https://api.vercel.com/v1/query/web-analytics/visits';
// The Vercel project and team: names, not secrets
const VERCEL_PROJECT = 'addd';
const VERCEL_TEAM = 'stasiosdesign';
const SOURCE = 'Vercel Web Analytics';
const CACHE_MS = 5 * 60_000;
const ROWS = 50;

type Counts = { visitors: number; pageviews: number };
type Row = Counts & { key: string };

const headers = (origin: string | null) => ({
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
  ...(origin && ALLOWED_ORIGINS.has(origin)
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'accept, authorization', 'Access-Control-Allow-Methods': 'GET, OPTIONS' }
    : {}),
});
const json = (body: unknown, status: number, origin: string | null) => new Response(JSON.stringify(body), { status, headers: headers(origin) });

/** A member of the Sanity project, checked with Sanity itself: a valid session with a role in it */
async function member(header: string | null): Promise<boolean> {
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return false;
  const response = await fetch(`https://${projectId}.api.sanity.io/v2025-02-19/users/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return false;
  const me = (await response.json()) as { id?: string; role?: string; roles?: { name?: string }[] };
  return Boolean(me.id && (me.role || me.roles?.some((role) => role.name)));
}

async function vercel(path: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(`${API}/${path}`);
  url.search = new URLSearchParams({ projectId: VERCEL_PROJECT, slug: VERCEL_TEAM, ...params }).toString();
  const response = await fetch(url, { headers: { Authorization: `Bearer ${VERCEL_ANALYTICS_TOKEN}` }, signal: AbortSignal.timeout(20_000) });
  if (response.ok) return response.json();
  const detail = await response.text().catch(() => '');
  console.error('[analytics] Vercel answered', response.status, path, detail.slice(0, 300));
  if (response.status === 401 || response.status === 403) {
    throw new RouteError(502, 'Vercel refused the analytics token: it may have expired or been revoked. A new one goes in VERCEL_ANALYTICS_TOKEN (Vercel, Settings, Environment Variables, Preview).', 'not-connected');
  }
  if (response.status === 402) throw new RouteError(502, 'Vercel says this needs a paid plan.', 'upstream');
  if (response.status === 429) throw new RouteError(503, 'Vercel is asking for fewer requests just now. Try again in a minute.', 'upstream');
  throw new RouteError(502, 'Vercel’s analytics could not be read just now. Try again in a minute.', 'upstream');
}

const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : Number(value) || 0);
const rowsOf = (body: unknown): Record<string, unknown>[] => {
  const data = (body as { data?: unknown })?.data;
  return Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
};
/* A period's totals: the aggregate grouped by environment, which (production
   only, Vercel's default) is one row for the whole period. Not visits/count:
   on 7 Dec 2026 it answered 0 for a period whose aggregates had visits. */
const totalsOf = (body: unknown): Counts =>
  rowsOf(body).reduce<Counts>((sum, row) => ({ visitors: sum.visitors + num(row.visitors), pageviews: sum.pageviews + num(row.pageviews) }), { visitors: 0, pageviews: 0 });

async function report(query: URLSearchParams) {
  const { since, until, step, previous } = periodOf(query);
  const filter = filterOf(query);
  const range = (from: number, to: number) => ({ since: new Date(from).toISOString(), until: new Date(to).toISOString(), ...(filter ? { filter } : {}) });
  const [totals, before, series, ...breakdowns] = await Promise.all([
    vercel('aggregate', { ...range(since, until), by: 'environment', limit: '10' }).then(totalsOf),
    previous ? vercel('aggregate', { ...range(previous.since, previous.until), by: 'environment', limit: '10' }).then(totalsOf) : Promise.resolve(null),
    vercel('aggregate', { ...range(since, until), by: step, limit: '100' }).then(rowsOf),
    ...Object.values(DIMENSIONS).map((field) => vercel('aggregate', { ...range(since, until), by: field, limit: String(ROWS) }).then(rowsOf)),
  ]);
  const dimensions = Object.keys(DIMENSIONS) as Dimension[];
  return {
    ok: true as const,
    range: { from: new Date(since).toISOString(), to: new Date(until).toISOString() },
    step,
    totals,
    previous: before,
    series: series.map((row) => ({ at: String(row.timestamp ?? row[step] ?? ''), visitors: num(row.visitors), pageviews: num(row.pageviews) })).filter((point) => point.at),
    breakdowns: Object.fromEntries(
      dimensions.map((dimension, index) => [
        dimension,
        breakdowns[index].map((row): Row => {
          const value = row[DIMENSIONS[dimension]];
          return { key: value === null || value === undefined ? 'Others' : String(value), visitors: num(row.visitors), pageviews: num(row.pageviews) };
        }),
      ]),
    ),
    historyDays: HISTORY_DAYS,
    source: SOURCE,
    at: new Date().toISOString(),
  };
}

// Answers kept on this server for a few minutes, by question
const kept = new Map<string, { at: number; body: Awaited<ReturnType<typeof report>> }>();

export const OPTIONS: APIRoute = ({ request: req }) => new Response(null, { status: 204, headers: headers(req.headers.get('origin')) });

export const GET: APIRoute = async ({ request: req, url }) => {
  const origin = req.headers.get('origin');
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return json({ ok: false, code: 'unauthorised', error: 'This route only serves the Studio.' }, 403, origin);
  if (!(await member(req.headers.get('authorization')))) return json({ ok: false, code: 'unauthorised', error: 'Sign in to the Studio again: your session is not a member of this project.' }, 401, origin);
  if (!VERCEL_ANALYTICS_TOKEN) {
    return json({ ok: false, code: 'not-connected', error: 'Vercel Web Analytics is not connected on this deployment yet: it needs a Vercel token in VERCEL_ANALYTICS_TOKEN.' }, 503, origin);
  }
  const query = new URLSearchParams([...url.searchParams].filter(([name]) => name === 'period' || name === 'from' || name === 'to' || Object.hasOwn(DIMENSIONS, name)).sort(([a], [b]) => a.localeCompare(b)));
  const key = query.toString();
  const hit = kept.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return json(hit.body, 200, origin);
  try {
    const body = await report(query);
    kept.set(key, { at: Date.now(), body });
    if (kept.size > 200) kept.delete(kept.keys().next().value as string);
    return json(body, 200, origin);
  } catch (error) {
    if (error instanceof RouteError) return json({ ok: false, code: error.code, error: error.message }, error.status, origin);
    console.error('[analytics]', error);
    const timedOut = (error as { name?: string })?.name === 'TimeoutError';
    return json({ ok: false, code: 'upstream', error: timedOut ? 'Vercel took too long to answer. Try again in a minute.' : 'The analytics could not be read just now. Try again in a minute.' }, 502, origin);
  }
};
