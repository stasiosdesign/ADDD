/* The analytics route's reading of the Studio's question (src/sanity/analytics.ts):
   the period, inside what Vercel keeps, and the filters as Vercel's filter.
   Pure, so it is tested on its own (test/analytics.test.mjs). */

/** What Vercel's Hobby plan keeps */
export const HISTORY_DAYS = 30;
const DAY = 86_400_000;
const HOUR = 3_600_000;

export type Dimension = 'pages' | 'referrers' | 'countries' | 'devices' | 'browsers' | 'systems';

/** Each breakdown, as Vercel names its dimension */
export const DIMENSIONS: Record<Dimension, string> = {
  pages: 'requestPath',
  referrers: 'referrerHostname',
  countries: 'country',
  devices: 'deviceType',
  browsers: 'browserName',
  systems: 'osName',
};

/** A refusal the Studio shows as it is: its status, its words, and its kind */
export class RouteError extends Error {
  status: number;
  code: 'not-connected' | 'unauthorised' | 'upstream' | 'invalid';
  constructor(status: number, message: string, code: RouteError['code']) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10);
const startOfDay = (time: number) => Date.parse(dayOf(time));

/**
 * The period asked for (`period`: 24h, 7d or 30d; or `from` and `to`, two
 * days), inside what Vercel keeps: its ends (inclusive, in milliseconds),
 * its bucket (hours for a day or less), and the same length just before,
 * when that is kept too.
 */
export function periodOf(query: URLSearchParams, now = Date.now()) {
  const earliest = startOfDay(now) - (HISTORY_DAYS - 1) * DAY;
  const preset = query.get('period');
  let since: number;
  let until = now;
  let step: 'hour' | 'day' = 'day';
  if (preset === '24h') {
    // the 24 whole hours up to and including this one
    since = Math.floor(now / HOUR) * HOUR - 23 * HOUR;
    step = 'hour';
  } else if (preset === '7d' || preset === '30d' || !query.has('from')) {
    since = startOfDay(now) - ((preset === '30d' ? 30 : 7) - 1) * DAY;
  } else {
    const from = Date.parse(`${query.get('from')}T00:00:00Z`);
    const to = Date.parse(`${query.get('to') ?? query.get('from')}T00:00:00Z`);
    if (Number.isNaN(from) || Number.isNaN(to)) throw new RouteError(400, 'The period’s days could not be read.', 'invalid');
    since = Math.max(earliest, Math.min(from, to));
    until = Math.min(now, Math.max(from, to) + DAY - 1);
    if (until < since) until = Math.min(now, since + DAY - 1);
    // a single day reads best by the hour
    if (until - since < DAY) step = 'hour';
  }
  since = Math.max(since, earliest);
  const length = until - since;
  const previous = since - length - 1 >= earliest ? { since: since - length - 1, until: since - 1 } : null;
  return { since, until, step, previous };
}

/** The filters, as Vercel's filter (OData): only the dimensions offered, each value quoted, '' for none */
export function filterOf(query: URLSearchParams): string {
  const parts: string[] = [];
  for (const [dimension, field] of Object.entries(DIMENSIONS)) {
    const value = query.get(dimension);
    if (value === null || value === '') continue;
    if (value.length > 300) throw new RouteError(400, 'A filter is too long.', 'invalid');
    parts.push(`${field} eq '${value.replace(/'/g, "''")}'`);
  }
  return parts.join(' and ');
}
