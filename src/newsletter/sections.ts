/* A post's content in sections, one per <h2> (2026-11-16), for the post
   page's rows (NewsletterIssue.astro): each section's heading beside its
   words. The content before the first <h2> is a section with no heading.
   beehiiv wraps its blocks in a div or two: those single wrappers are gone
   through first; an <h2> deeper than that stays where it is, in its
   section's words. */
import { ELEMENT_NODE, TEXT_NODE, parse, render, type Node } from "ultrahtml";

export interface PostSection {
  /** the heading's inner markup ("" for the opening section) */
  heading: string;
  html: string;
  /** the issue's partner or sponsor, set apart on a panel of its own */
  partner: boolean;
}

/* A recurring section (2026-11-19): the issue's partner or sponsor */
const PARTNER = /\b(partner|sponsor)/i;

/* Nothing to read (2026-11-30): a rule, a line break, or a block holding
   only spaces, breaks and rules (beehiiv's spacers), with no picture,
   embed or list in it. Taken off the start and end of every section, so
   none opens or closes on a gap or a stray rule. */
const MEDIA = new Set(["img", "iframe", "video", "picture", "svg", "table", "ul", "ol", "figure", "blockquote"]);
const textOf = (node: Node): string =>
  node.type === TEXT_NODE ? node.value : node.type === ELEMENT_NODE ? (node.children ?? []).map(textOf).join("") : "";
const hasMedia = (node: Node): boolean =>
  node.type === ELEMENT_NODE && (MEDIA.has(node.name) || (node.children ?? []).some(hasMedia));
const empty = (node: Node): boolean =>
  blank(node) ||
  (node.type === ELEMENT_NODE && (node.name === "hr" || node.name === "br" || (!hasMedia(node) && !textOf(node).replace(/[\s ​]+/g, ""))));
const trim = (nodes: Node[]): Node[] => {
  let a = 0;
  let b = nodes.length;
  while (a < b && empty(nodes[a])) a++;
  while (b > a && empty(nodes[b - 1])) b--;
  return nodes.slice(a, b);
};

const WRAPPERS = new Set(["div", "section", "article", "main"]);
const blank = (node: Node) => node.type === TEXT_NODE && !node.value.replace(/[\s ]+/g, "");
const hasHeading = (node: Node): boolean =>
  node.type === ELEMENT_NODE && (node.name === "h2" || (node.children ?? []).some(hasHeading));
/* (2026-11-19) beehiiv's blocks come in wrappers of their own, several
   side by side and some deep (the 18 November issue: no <h2> at the top
   level at all, so it was one untitled row). A wrapper with a section
   heading somewhere inside is opened, wherever it is, so every <h2> reaches
   the top and starts its row; a wrapper with none stays whole, in order. */
const flatten = (nodes: Node[]): Node[] =>
  nodes.flatMap((node) => (node.type === ELEMENT_NODE && WRAPPERS.has(node.name) && hasHeading(node) ? flatten(node.children) : [node]));

export async function postSections(html: string): Promise<PostSection[]> {
  let nodes: Node[] = parse(html).children;
  for (;;) {
    const solid = nodes.filter((node) => !blank(node));
    const only = solid[0];
    if (solid.length !== 1 || only.type !== ELEMENT_NODE || !WRAPPERS.has(only.name)) break;
    nodes = only.children;
  }
  nodes = flatten(nodes);
  const groups: { heading: Node[] | null; partner: boolean; nodes: Node[] }[] = [{ heading: null, partner: false, nodes: [] }];
  for (const node of nodes) {
    const group = groups[groups.length - 1];
    if (node.type === ELEMENT_NODE && node.name === "h2") groups.push({ heading: node.children, partner: PARTNER.test(textOf(node)), nodes: [] });
    // (2026-11-30) the partner's block ends at the rule under it: what
    // follows is the issue itself (its greeting, as a rule), not the
    // partner's panel, so it starts a row of its own
    else if (group.partner && node.type === ELEMENT_NODE && node.name === "hr" && trim(group.nodes).length) groups.push({ heading: null, partner: false, nodes: [] });
    else group.nodes.push(node);
  }
  const out = await Promise.all(groups.map(async (group) => ({
    heading: group.heading ? (await Promise.all(group.heading.map((n) => render(n)))).join("").trim() : "",
    html: (await Promise.all(trim(group.nodes).map((n) => render(n)))).join("").trim(),
    partner: group.partner,
  })));
  // a section with nothing in it: an untitled one is dropped; a titled one
  // keeps its heading only if the issue gave it nothing else (never seen)
  return out.filter((section) => section.html || section.heading);
}
