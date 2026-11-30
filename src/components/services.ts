/*
  The five routes (the Software & Licensing Audit the fifth since
  2026-11-30), in the order the homepage's deck stacks them
  (ServiceDeck.astro) and the order of their diagrams (ServiceDiagram.astro):
  where each card leads, and the short list of what it covers. The list is
  the card's and the hero's of the page it opens into (ServiceHero.astro),
  so a card's list stays the same words as the card becomes the page. The
  words are the short forms of what each service page sets out.
*/
export interface ServiceRoute {
  /** the service page, root-relative so it holds one folder deep too */
  href: string;
  /** what the route covers, a line each */
  covers: string[];
  /** what kind of route it is, a word (the deck's card, in its foot) */
  kind: string;
  /** its format, in a few words (the deck's card, by its number) */
  format: string;
  /** the route's own ground, its sub-brand, wherever it shows: the deck's
      card and the page's hero across their whole width (the nav's card
      has it too, ServiceCard.astro), each drawn by ServiceGround.astro:
      the Workflow Workshop's dash-dot squares laid flat (plan), Before
      Revit's square grid of dots (grid), the Technology Blueprint's
      dash-dot lattice (blueprint), the Ongoing Advisory's isometric paper
      (paper), the Software & Licensing Audit's ledger (ledger). Without
      one, the lattice in the diagram's panel alone. */
  ground?: "plan" | "grid" | "blueprint" | "paper" | "ledger";
}

export const SERVICES: ServiceRoute[] = [
  {
    href: "/workshops-audits",
    ground: "plan",
    kind: "Workshop",
    format: "Half a day",
    covers: ["A half day with your team", "How work actually moves", "Where tools and workflows create friction", "A written report of priorities", "No further commitment"],
  },
  {
    href: "/before-revit",
    ground: "grid",
    kind: "Research",
    format: "Early design",
    covers: ["The early stages of design", "Tools, information and decisions", "What carries into Revit or Archicad", "What is recreated or lost on the way", "What should change first"],
  },
  {
    href: "/technology-blueprint",
    ground: "blueprint",
    kind: "Strategy",
    format: "Eight weeks",
    covers: ["Eight weeks, practice-wide", "Workflows and software", "Licensing costs", "Infrastructure, data and AI readiness", "A sequenced roadmap"],
  },
  {
    href: "/advisory",
    ground: "paper",
    kind: "Advisory",
    format: "Monthly",
    covers: ["A monthly 60-minute session", "A rotating theme", "Decision frameworks and comparisons", "Questions between sessions", "One practice membership"],
  },
  {
    href: "/software-licensing-audit",
    ground: "ledger",
    kind: "Audit",
    format: "Desk-based",
    covers: ["What the practice pays for", "Licences and their terms", "How software is used", "Overlaps and redundancy", "Fit with the practice’s needs"],
  },
];
