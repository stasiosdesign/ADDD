/* Reports and newsletter issues as insight cards (InsightCard.astro): the
   cards on the Reports and Newsletter pages, in the home page's research
   slider and in the "related" sliders. Each collection lives in Sanity
   (REPORTS_QUERY, ISSUES_QUERY, INSIGHTS_QUERY); while a list is empty the
   page keeps the cards it was built with (its defaults). */
import { hasImage, imageAttrs, type SanityImage } from './image';

/** What the card queries return (src/sanity/queries.ts, CARD) */
export type Insight = {
  _id: string;
  _type: 'report' | 'newsletterIssue';
  title: string;
  slug: string;
  category?: string | null;
  summary?: string | null;
  cover?: SanityImage | null;
  readTime?: string | null;
  author?: string | null;
  publishedAt?: string | null;
  /** a report as a product (2026-11-17): what it is, and its price (none: free) */
  format?: string | null;
  price?: string | null;
};

/** The props InsightCard.astro takes */
export type Card = {
  href: string; image: string; category: string; title: string; description?: string; meta: string[];
  /** what it is, the label at a publication card's foot (PublicationCard.astro): the report's
      "What it is" (format), else Report or Newsletter */
  format?: string;
};

export const insightHref = (item: Pick<Insight, '_type' | 'slug'>) =>
  item._type === 'report' ? `/reports/${item.slug}` : `/newsletter/${item.slug}`;

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * A card for an item. `meta` is the row under the title: by default the kind
 * (Report / Newsletter) and the reading time, as the home page shows them; an
 * index page passes its own choice (the author or the date, then the time).
 */
export function cardOf(item: Insight, meta?: (item: Insight) => string[], freeLabel = 'Free'): Card {
  const image = hasImage(item.cover) ? imageAttrs(item.cover, 900).src : 'assets/images/allister-presenting.jpg';
  const kind = item._type === 'report' ? 'Report' : 'Newsletter';
  return {
    href: insightHref(item),
    image,
    category: item.category ?? kind,
    title: item.title,
    description: item.summary ?? undefined,
    format: item.format?.trim() || kind,
    meta: (meta ? meta(item) : item.format ? productMeta(item, freeLabel) : [kind, item.readTime ?? '']).filter(Boolean),
  };
}

/** A product's meta row: what it is, then its price or Free */
export const productMeta = (item: Insight, freeLabel = 'Free'): string[] => [item.format ?? '', item.price?.trim() || freeLabel].filter(Boolean);

/** A card's meta row for an index page: a product's kind and price, else the author or the date, then the reading time */
export const indexMeta = (item: Insight, freeLabel = 'Free'): string[] =>
  item.format ? productMeta(item, freeLabel) : [item.author ?? (item.publishedAt ? formatDate(item.publishedAt) : ''), item.readTime ?? ''].filter(Boolean);
