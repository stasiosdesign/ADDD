/* Visual editing in the Studio's Visual editor (Sanity's Presentation tool).

   Staging and development only: production builds leave it out, and even
   there it loads only when the page is open in a frame (BaseLayout.astro), so
   visitors never download it. With the Studio as the parent it:
   - connects the click-to-edit outlines (enableVisualEditing);
   - asks the Studio for each document on the page in live mode
     (enableLiveMode): the Studio runs the queries with the editor's own
     login, drafts included, and sends every change as it is typed, so no
     token reaches the browser;
   - writes those drafts into the elements that show them, and again
     whenever Barba brings a page in.

   What it reads from the page (content.ts): an element naming its document
   (data-page-doc, data-page-type: the Barba container, or a nested block
   such as the closing call to action, which every page takes from the Home
   page) and, inside it, each element naming the field it shows:
   - data-page-field="hero.heading"       the element's text; on an <img>, its
                                          picture (its copies up to
                                          data-page-width, in the img's sizes)
   - data-page-bg="cost.cards.0.image"    a slot drawn with a background picture
   - data-page-rich (with a field)        written text (Portable Text), drawn
                                          as paragraphs, lists and links
   - data-page-date (with a field)        a date, written out (25 November 2026)
   - data-page-list="faq.questions"       a list of blocks, redrawn from the
                                          draft in its order: each block an
                                          element carrying its key
                                          (data-page-item), its fields marked
                                          by name (data-page-item-field)
   A field a draft leaves empty keeps the page's own words. The page underneath
   is rendered by staging in draft mode (src/sanity/draft-mode/), so anything
   else a draft changes shows when the preview reloads. */
import { createQueryStore } from '@sanity/core-loader';
import { createDataAttribute, enableVisualEditing } from '@sanity/visual-editing-standalone';
import { sanityClient } from './client';
import { longDate, valueAt, type Block, type Doc } from './content';
import { hasImage, imageAttrs, urlFor } from './image';
import { widthsUpTo } from '../images/ladder';
import { PAGE_QUERY } from './queries';
import { layoutTimeline, type TimelineValue } from './timeline';

type Path = NonNullable<Parameters<typeof createDataAttribute>[0]['path']>;
type Ref = { id: string; type: string };

// The Studio framing this page; its outlines open documents there
const studioUrl = (() => {
  try {
    return new URL(document.referrer).origin;
  } catch {
    return 'https://addd.sanity.studio';
  }
})();

// A path into a document, with list positions as numbers ("cards.0.title")
const toPath = (field: string): (string | number)[] => field.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));

/* Editing or browsing (2026-11-30): the Studio's Edit switch (the
   protocol's EDIT_MODE_MESSAGE). Browsing, a field's mark is kept aside
   (data-sanity-off), so Sanity's outlines find nothing to outline or take
   clicks from, and the page works as the live site does: its links, menus
   and controls; editing again, the marks are put back. */
let browsing = false;
const mark = (el: Element, path: Path, ref: Ref) => {
  if (!(el instanceof HTMLElement)) return;
  const value = createDataAttribute({ baseUrl: studioUrl, id: ref.id, type: ref.type, path }).toString();
  if (browsing) {
    el.dataset.sanityOff = value;
    delete el.dataset.sanity;
  } else {
    el.dataset.sanity = value;
    delete el.dataset.sanityOff;
  }
};
const setBrowsing = (next: boolean) => {
  if (next === browsing) return;
  browsing = next;
  const [from, to] = next ? ['data-sanity', 'data-sanity-off'] : ['data-sanity-off', 'data-sanity'];
  document.querySelectorAll(`[${from}]`).forEach((el) => {
    el.setAttribute(to, el.getAttribute(from) ?? '');
    el.removeAttribute(from);
  });
};

// Text as a reader sees it: every run of spaces and line breaks one space
const collapse = (text: string) => text.replace(/\s+/g, ' ').trim();

// Whether an element holds text of its own beside its child elements
const hasLooseText = (el: Element) => [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '');

// The element that holds a line's words: down through wrappers with one child
// and no text of their own (.br-hero__line > .br-hero__ink)
const textHolder = (el: Element): Element => {
  let holder = el;
  while (holder.children.length === 1 && !hasLooseText(holder)) holder = holder.children[0];
  return holder;
};

/**
 * A field's text in its element, keeping the page's markup. Text the page
 * already shows (however its markup splits it into lines or runs) is left
 * exactly as built: replacing it flattened statements set line by line (the
 * Before Revit hero's three lines ran together across the page, and their
 * animation lost its targets). Changed text set in lines (a "\n" per line,
 * and one element per line on the page) goes line by line into those
 * elements, a line added copying the first; anything else is plain text.
 */
const setText = (el: Element, value: unknown) => {
  if (typeof value !== 'string' || value.trim() === '') return;
  if (collapse(el.textContent ?? '') === collapse(value)) return;
  const lines = value.split('\n');
  const parts = [...el.children];
  const inLines = lines.length > 1 && parts.length > 0 && !hasLooseText(el) && parts.every((part) => part.tagName === parts[0].tagName && part.className === parts[0].className);
  if (!inLines) {
    el.textContent = value;
    return;
  }
  while (parts.length < lines.length) {
    const copy = parts[0].cloneNode(true) as Element;
    parts[parts.length - 1].after(copy);
    parts.push(copy);
  }
  parts.forEach((part, index) => {
    if (index < lines.length) textHolder(part).textContent = lines[index];
    else part.remove();
  });
  // Its name for screen readers, where the lines themselves are hidden from them
  if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', collapse(value));
};

/* Written text (2026-11-25, the legal pages' sections: data-page-rich),
   as the Studio keeps it (Portable Text: one block per paragraph,
   subheading or list item) drawn as the page's own renderer draws it
   (astro-portabletext): <p>, <h3>, <ul>/<ol> round their items, <strong>,
   <em> and links. Built as elements, never as HTML from the draft. */
type RichSpan = { _type?: string; text?: string; marks?: string[] };
type RichBlock = { _type?: string; style?: string; listItem?: string; children?: RichSpan[]; markDefs?: { _key: string; href?: string }[] };
const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i;

function richNodes(blocks: RichBlock[]): Node[] {
  const out: Node[] = [];
  let list: HTMLElement | null = null;
  for (const block of blocks) {
    if (block?._type !== 'block') continue;
    let host: HTMLElement;
    if (block.listItem) {
      const tag = block.listItem === 'number' ? 'ol' : 'ul';
      if (!list || list.localName !== tag) out.push((list = document.createElement(tag)));
      host = document.createElement('li');
      list.append(host);
    } else {
      list = null;
      host = document.createElement(block.style === 'h3' ? 'h3' : block.style === 'h2' ? 'h2' : 'p');
      out.push(host);
    }
    for (const span of block.children ?? []) {
      let node: Node = document.createTextNode(span.text ?? '');
      for (const name of span.marks ?? []) {
        let wrap: HTMLElement;
        if (name === 'strong' || name === 'em') wrap = document.createElement(name);
        else {
          const href = block.markDefs?.find((def) => def._key === name)?.href;
          if (!href || !SAFE_HREF.test(href)) continue;
          wrap = Object.assign(document.createElement('a'), { href });
        }
        wrap.append(node);
        node = wrap;
      }
      host.append(node);
    }
  }
  return out;
}

const setRich = (el: Element, value: unknown) => {
  if (!Array.isArray(value) || value.length === 0) return;
  const drawn = document.createElement('div');
  drawn.append(...richNodes(value as RichBlock[]));
  if (drawn.innerHTML !== el.innerHTML) el.replaceChildren(...drawn.childNodes);
};

// A field's value as its element shows it: a date (data-page-date) as the
// site writes it, anything else as it is
const shown = (el: HTMLElement, value: unknown) => (el.dataset.pageDate !== undefined ? longDate(value) : value);

// A picture: its copies at the widths its placement takes, up to its need
// (data-page-width: images/slots.ts), the page's own sizes kept. The AVIF
// copies of the page's own file (a <picture>'s source) give way to it.
const setImage = (el: Element, value: unknown) => {
  if (!(el instanceof HTMLImageElement) || !hasImage(value)) return;
  const { src, width } = imageAttrs(value, Number(el.dataset.pageWidth) || 1600);
  if (el.getAttribute('src') === src) return;
  const picture = el.parentElement instanceof HTMLPictureElement ? el.parentElement : null;
  const sizes = el.getAttribute('sizes') || picture?.querySelector('source')?.getAttribute('sizes') || '';
  picture?.querySelectorAll('source').forEach((source) => source.remove());
  if (sizes) {
    el.sizes = sizes;
    el.srcset = widthsUpTo(width).map((w) => `${urlFor(value).width(w).url()} ${w}w`).join(', ');
  }
  el.src = src;
};

const setBackground = (el: Element, value: unknown) => {
  if (!(el instanceof HTMLElement) || !hasImage(value)) return;
  const url = `url(${urlFor(value).width(Number(el.dataset.pageWidth) || 1600).url()})`;
  if (el.style.backgroundImage !== url) el.style.backgroundImage = url;
};

/* What the editor can select (2026-11-17, at the user's word): anything
   that repeats is one block. A list (tabs, cards, questions, steps), the
   fields of a list's entries shown anywhere in a section, and a timeline
   are outlined as a whole, at the element that holds all of them, and a
   click opens that list in the Studio's panel, where adding, ordering and
   changing its entries is explained. Their words are still drawn live, but
   not outlined one by one. A single field (a heading, a line, a picture)
   stays selectable on its own. An element can name its block itself
   (data-page-block="examine.tabs"): everything inside it is that block. */
type Claims = { direct: [Element, Path][]; groups: Map<string, { path: string; members: Element[] }> };

// the path of the list a field belongs to ("examine.tabs.2.title" → "examine.tabs"), or null
const listOf = (path: string): string | null => {
  const parts = path.split('.');
  const at = parts.findIndex((part) => /^\d+$/.test(part));
  return at > 0 ? parts.slice(0, at).join('.') : null;
};

const inBlock = (el: Element) => !!el.parentElement?.closest('[data-page-block]') || (el as HTMLElement).dataset?.pageBlock !== undefined;

function claim(claims: Claims, el: Element, path: string, asList = false) {
  if (inBlock(el)) return;
  const list = asList ? path : listOf(path);
  if (!list) {
    claims.direct.push([el, toPath(path) as Path]);
    return;
  }
  // one block per list in each section (a list shown in two places is two blocks)
  const section = el.closest('section, [data-page-doc]');
  const id = `${list}|${section ? [...document.querySelectorAll('section, [data-page-doc]')].indexOf(section) : -1}`;
  const group = claims.groups.get(id) ?? { path: list, members: [] };
  group.members.push(el);
  claims.groups.set(id, group);
}

// the nearest element holding every one of them
function holderOf(members: Element[]): Element {
  let holder: Element | null = members[0];
  while (holder && !members.every((m) => holder!.contains(m))) holder = holder.parentElement;
  return holder ?? members[0];
}

function applyClaims(claims: Claims, scope: Element[], ref: Ref) {
  // last time's outlines go, so an element that is now part of a block loses its own
  scope.forEach((root) => {
    if (root instanceof HTMLElement && root.dataset.pageDoc === ref.id) { delete root.dataset.sanity; delete root.dataset.sanityOff; }
    root.querySelectorAll<HTMLElement>('[data-sanity], [data-sanity-off]').forEach((el) => {
      if (el.closest('[data-page-doc]') === root || el.closest<HTMLElement>('[data-page-doc]')?.dataset.pageDoc === ref.id) { delete el.dataset.sanity; delete el.dataset.sanityOff; }
    });
  });
  claims.direct.forEach(([el, path]) => mark(el, path, ref));
  claims.groups.forEach(({ path, members }) => {
    const holder = holderOf(members);
    if (!inBlock(holder)) mark(holder, toPath(path) as Path, ref);
  });
  document.querySelectorAll<HTMLElement>('[data-page-block]').forEach((el) => {
    if (scopeOf(el, ref.id) && el.dataset.pageBlock) mark(el, toPath(el.dataset.pageBlock) as Path, ref);
  });
}

// A timeline (StageTimeline.astro): redrawn from the draft, every stage at its
// length, so changing one in the Studio resizes its box at once
function renderTimeline(root: HTMLElement, value: TimelineValue) {
  const { units, stages } = layoutTimeline(value);
  const rows = [...root.querySelectorAll<HTMLElement>('[data-tl-row]')];
  const template = rows[0];
  if (!template || stages.length === 0) return;
  const holder = template.parentElement!;
  while (rows.length < stages.length) {
    const copy = template.cloneNode(true) as HTMLElement;
    holder.append(copy);
    rows.push(copy);
  }
  rows.slice(stages.length).forEach((row) => row.remove());
  root.style.setProperty('--tl-count', String(units));
  stages.forEach((stage, i) => {
    const row = rows[i];
    const num = row.querySelector('[data-tl-num]');
    if (num) num.textContent = `${String(i + 1).padStart(2, '0')} /`;
    const box = row.querySelector<HTMLElement>('[data-tl-box]');
    if (box) box.style.gridColumn = `${stage.start + 2} / span ${stage.span}`;
    const title = row.querySelector('[data-tl-title]');
    if (title) title.textContent = stage.title;
    const when = row.querySelector<HTMLElement>('[data-tl-when]');
    if (when) {
      when.textContent = stage.when;
      when.hidden = !stage.when;
    }
    const items = row.querySelector('[data-tl-items]');
    if (items) {
      items.replaceChildren(
        ...stage.items.map((item) => {
          const li = document.createElement('li');
          li.className = `is--${item.by}`;
          li.textContent = item.label;
          return li;
        }),
      );
    }
  });
}

// A list of a page's repeatable blocks (a FAQ's questions, a grid of cards):
// redrawn from the draft in its order, so adding, removing and moving a block
// shows at once (a new one copies the first's markup). The list is selected
// as one block (above), its entries' words drawn into them here.
function renderList(list: HTMLElement, blocks: Block[]) {
  const current = [...list.querySelectorAll<HTMLElement>(':scope > [data-page-item]')];
  const template = current[0];
  if (!template) return;
  const byKey = new Map(current.map((el) => [el.dataset.pageItem, el]));
  let previous: HTMLElement | null = null;
  for (const block of blocks) {
    let el = byKey.get(block._key);
    byKey.delete(block._key);
    if (!el) {
      el = template.cloneNode(true) as HTMLElement;
      el.dataset.pageItem = block._key;
    }
    delete el.dataset.sanity;
    delete el.dataset.sanityOff;
    el.querySelectorAll<HTMLElement>('[data-page-item-field]').forEach((field) => {
      const name = field.dataset.pageItemField ?? '';
      const value = block[name];
      delete field.dataset.sanity;
      delete field.dataset.sanityOff;
      if (field instanceof HTMLImageElement) setImage(field, value);
      else if (field.dataset.pageItemBg !== undefined) setBackground(field, value);
      else if (field.dataset.pageRich !== undefined) setRich(field, value);
      else setText(field, shown(field, value));
    });
    if (previous) previous.after(el);
    else list.prepend(el);
    previous = el;
  }
  byKey.forEach((el) => el.remove());
}

const scopeOf = (el: Element, id: string) => el.closest<HTMLElement>('[data-page-doc]')?.dataset.pageDoc === id;

function renderDoc(ref: Ref, doc: Doc) {
  const claims: Claims = { direct: [], groups: new Map() };
  document.querySelectorAll<HTMLElement>('[data-page-timeline]').forEach((root) => {
    if (!scopeOf(root, ref.id) || !root.dataset.pageTimeline) return;
    const value = valueAt(doc, root.dataset.pageTimeline);
    if (value && typeof value === 'object') renderTimeline(root, value as TimelineValue);
  });
  document.querySelectorAll<HTMLElement>('[data-page-list]').forEach((list) => {
    if (!scopeOf(list, ref.id) || !list.dataset.pageList) return;
    const blocks = valueAt(doc, list.dataset.pageList);
    if (Array.isArray(blocks) && blocks.length > 0) renderList(list, blocks as Block[]);
    claim(claims, list, list.dataset.pageList, true);
  });
  document.querySelectorAll<HTMLElement>('[data-page-field]').forEach((el) => {
    if (!scopeOf(el, ref.id) || !el.dataset.pageField || el.closest('[data-page-list]')) return;
    const path = el.dataset.pageField;
    claim(claims, el, path);
    const value = valueAt(doc, path);
    if (el instanceof HTMLImageElement) setImage(el, value);
    else if (el.dataset.pageRich !== undefined) setRich(el, value);
    else setText(el, shown(el, value));
  });
  document.querySelectorAll<HTMLElement>('[data-page-bg]').forEach((el) => {
    if (!scopeOf(el, ref.id) || !el.dataset.pageBg || el.closest('[data-page-list]')) return;
    claim(claims, el, el.dataset.pageBg);
    setBackground(el, valueAt(doc, el.dataset.pageBg));
  });
  applyClaims(claims, [...document.querySelectorAll(`[data-page-doc="${CSS.escape(ref.id)}"]`)], ref);
}

// The Studio's address bar follows the page: every page Barba brings in is
// reported, and a page the Studio asks for is opened through Barba, keeping
// its transitions. Same-page moves are ignored.
type Barba = { hooks: { after: (hook: () => void) => void }; go?: (href: string) => Promise<void> };
const getBarba = () => (window as unknown as { barba?: Barba }).barba;
const samePage = (url: string) => new URL(url, location.href).pathname === location.pathname;

/* Every change of address, however it is made (2026-11-17): Barba's
   transitions (it may not be set up yet when this script runs, so its own
   hooks can't be relied on: the Studio then kept showing the last page's
   form, and the new page's blocks were never marked), links, back and
   forward. Each listener hears the address once it has changed, and again
   once the new page has had time to come in. */
const urlListeners = new Set<() => void>();
let lastUrl = location.href;
const urlChanged = () => {
  if (location.href === lastUrl) return;
  lastUrl = location.href;
  urlListeners.forEach((fn) => fn());
};
(["pushState", "replaceState"] as const).forEach((name) => {
  const original = history[name].bind(history);
  history[name] = ((...args: Parameters<History["pushState"]>) => {
    original(...args);
    queueMicrotask(urlChanged);
  }) as History[typeof name];
});
window.addEventListener("popstate", urlChanged);
const onUrlChange = (fn: () => void) => urlListeners.add(fn);

/* Every click on a marked field told to the Studio (2026-11-30, the
   protocol's REVEAL_MESSAGE), so it opens the field each time, the same
   one again too (Sanity reports a choice only when it changes). Heard
   first, before Sanity's own outlines take the click; the field is found
   under the pointer, beneath any outline drawn over it. The mark's path
   (cards:0.title, cards:key.title) is passed in the Studio's own form
   (cards[0].title, cards[_key=="key"].title). */
const studioPath = (urlPath: string) =>
  urlPath
    .split('.')
    .map((part) => part.split(':').map((piece, i) => (i === 0 ? piece : /^\d+$/.test(piece) ? `[${piece}]` : `[_key=="${piece}"]`)).join(''))
    .join('.');
window.addEventListener(
  'click',
  (event) => {
    if (browsing) return;
    const marked = document.elementsFromPoint(event.clientX, event.clientY).map((el) => el.closest('[data-sanity]')).find(Boolean);
    const value = marked?.getAttribute('data-sanity');
    if (!value) return;
    const fields = new Map(value.split(';').map((part) => part.split('=') as [string, string]));
    const id = fields.get('id');
    const path = fields.get('path');
    if (id && path) window.parent.postMessage({ type: 'sanity-cms/reveal', id, path: studioPath(decodeURIComponent(path)) }, '*');
  },
  true,
);

enableVisualEditing({
  zIndex: 10000, // above the site's own layers
  history: {
    subscribe: (navigate) => {
      const report = () => navigate({ type: 'push', url: `${location.pathname}${location.search}${location.hash}` });
      navigate({ type: 'replace', url: `${location.pathname}${location.search}${location.hash}` });
      onUrlChange(report);
      return () => urlListeners.delete(report);
    },
    update: (change) => {
      if (change.type === 'pop') return history.back();
      if (samePage(change.url)) return;
      const barba = getBarba();
      if (barba?.go) barba.go(change.url);
      else location.assign(change.url);
    },
  },
});

// One live query per document, made the first time a page shows it; its
// latest draft is drawn in on arrival and again on every page Barba brings in
const { createFetcherStore, enableLiveMode } = createQueryStore({ client: sanityClient, ssr: false });
const live = new Map<string, { ref: Ref; latest?: Doc }>();

function update() {
  const refs = new Map<string, Ref>();
  document.querySelectorAll<HTMLElement>('[data-page-doc]').forEach((el) => {
    const id = el.dataset.pageDoc;
    if (id) refs.set(id, { id, type: el.dataset.pageType || id });
  });
  refs.forEach((ref, id) => {
    const known = live.get(id);
    if (known) {
      if (known.latest) renderDoc(ref, known.latest);
      return;
    }
    const entry: { ref: Ref; latest?: Doc } = { ref };
    live.set(id, entry);
    createFetcherStore<Doc | null>(PAGE_QUERY, { id }).subscribe(({ data }) => {
      if (!data) return;
      entry.latest = data;
      renderDoc(ref, data);
    });
  });
}

enableLiveMode({ client: sanityClient });
update();
/* A new page: its documents drawn and its fields marked the moment Barba
   puts its container in (2026-11-30). Until then this waited set times
   after the address changed (0.4, 1.2 and 2.5s): a page that came in
   later, or a click made sooner, met fields not yet marked, and the
   Studio opened nothing. */
new MutationObserver((records) => {
  if (records.some((record) => [...record.addedNodes].some((node) => node instanceof HTMLElement && node.matches('[data-barba="container"]')))) update();
}).observe(document.body, { childList: true });

// Opening a section in the Studio's side panel scrolls the page to it: the
// Studio posts the section's field name (SHOW_SECTION_MESSAGE in
// @stasiosdesign/sanity-cms/protocol), and the first element showing a
// field of that section is brought into view
const SHOW_SECTION = new Set(['sanity-cms/show-section', 'tomrow/show-section']);
window.addEventListener('message', (event) => {
  if (event.source !== window.parent || !SHOW_SECTION.has(event.data?.type) || typeof event.data.section !== 'string') return;
  const name = CSS.escape(event.data.section);
  const part = [...document.querySelectorAll(`[data-page-field="${name}"], [data-page-field^="${name}."], [data-page-list^="${name}."], [data-page-bg^="${name}."]`)].find(
    (el) => (el as HTMLElement).offsetParent !== null,
  );
  if (!part) return;
  const target = part.closest('section') ?? part;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Shift + G opens and closes the Studio's editing panel, also while the
// keyboard is in the page: the Studio can't hear keys pressed in its frame,
// so the page passes it on (TOGGLE_EDITOR_MESSAGE in
// @stasiosdesign/sanity-cms/protocol). Not while typing in a field.
window.addEventListener('keydown', (event) => {
  if (!event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || event.key.toLowerCase() !== 'g') return;
  const el = event.target;
  if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
  event.preventDefault();
  window.parent.postMessage({ type: 'sanity-cms/toggle-editor' }, '*');
});

// The Studio's Edit switch (EDIT_MODE_MESSAGE): this page says it can follow
// it as it loads, and answers each message with the mode it now follows, so
// a Studio that started listening late still finds out (EDIT_MODE_READY_MESSAGE)
window.addEventListener('message', (event) => {
  if (event.source !== window.parent || event.data?.type !== 'sanity-cms/edit-mode' || typeof event.data.editing !== 'boolean') return;
  setBrowsing(!event.data.editing);
  window.parent.postMessage({ type: 'sanity-cms/edit-mode-ready', editing: !browsing }, '*');
});
window.parent.postMessage({ type: 'sanity-cms/edit-mode-ready', editing: !browsing }, '*');
