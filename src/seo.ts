/* Search and sharing, in one place (2026-11-30, the SEO audit; the first
   pass 2026-11-29 is BaseLayout.astro's canonical, robots and tags).

   - Each main page's sharing picture (Open Graph, 1200 x 630) and what it
     shows, for those who can't see it: made by scripts/og/render.mjs from
     the page itself and the site's own pictures. A report shows its own
     cover (reportShareImage), a newsletter issue its picture from beehiiv;
     anything else the site's card.
   - What kind of page each is, for its structured data (schema.org): an
     about page, a contact page, a list of reports, or a page; and, for a
     service, the service it offers (named and described as the page does).
   Every page's title and summary are its own document's, in the Studio
   (its "Search and sharing" section); the defaults are src/sanity/defaults. */
import type { SanityImage } from "./sanity/image";
import { urlFor } from "./sanity/image";

export type ShareImage = { src: string; width: number; height: number; alt: string };

const card = (name: string, alt: string): ShareImage => ({ src: `/assets/images/og/og-${name}.jpg`, width: 1200, height: 630, alt });

/** The site's own card, for a page with no picture of its own */
export const SITE_CARD: ShareImage = { src: "/assets/images/share-card.png", width: 1200, height: 630, alt: "The ADDD logo: a red disc with four white triangles." };

type PageSeo = {
  image: ShareImage;
  /** schema.org's type for the page (WebPage when left out) */
  type?: "AboutPage" | "ContactPage" | "CollectionPage" | "WebPage";
  /** The service the page offers: its name and what it is, as the page says */
  service?: { name: string; serviceType: string };
};

/** By the page's clean address */
export const PAGES: Record<string, PageSeo> = {
  "/": { image: card("home", "The round ADDD logo at the centre of a field of words: architecture practices, workflows, BIM, software, data, AI.") },
  "/about": { type: "AboutPage", image: card("about", "Allister Lewis, founder of ADDD, in a black and white portrait, beside the words Better technology decisions.") },
  "/workshops-audits": {
    image: card("workshops-audits", "Workflow Workshop: an isometric drawing of a project lifted over a red-lit platform."),
    service: { name: "Workflow Workshop", serviceType: "Workflow workshop for architecture practices" },
  },
  "/before-revit": {
    image: card("before-revit", "Early Stage Design: an isometric drawing of concept design pressed down onto a red-lit platform."),
    service: { name: "Early Stage Design", serviceType: "Early-stage design workflow research" },
  },
  "/technology-blueprint": {
    image: card("technology-blueprint", "Technology Blueprint: an isometric network of connected software nodes."),
    service: { name: "Technology Blueprint", serviceType: "Technology strategy for architecture practices" },
  },
  "/advisory": {
    image: card("advisory", "Ongoing Advisory: an isometric cycle of connected parts on a red-lit ground."),
    service: { name: "Ongoing Advisory", serviceType: "Ongoing technology advisory for architecture practices" },
  },
  "/software-licensing-audit": {
    image: card("software-licensing-audit", "Software & Licensing Audit, beside the marks of software practices pay for: Adobe, Rhino, Bluebeam, Figma, Notion, Slack, ChatGPT and Google."),
    service: { name: "Software & Licensing Audit", serviceType: "Software cost and licensing review" },
  },
  "/tech-firms": {
    image: card("tech-firms", "AEC Tech Partners: a speaker presenting to an audience at an AEC technology talk."),
    service: { name: "AEC Tech Partners", serviceType: "Partnerships for AEC technology companies" },
  },
  "/stack-diagnostic": { image: card("stack-diagnostic", "Free Tech Stacks: a row of software cards set out stage by stage.") },
  "/reports": { type: "CollectionPage", image: card("reports", "Reports & Guides: three ADDD report covers fanned out.") },
  "/newsletter": { type: "CollectionPage", image: card("newsletter", "ADDDitive, the ADDD newsletter: Allister Lewis speaking on stage.") },
  "/contact": { type: "ContactPage", image: card("contact", "Talk to ADDD: Allister Lewis mid-conversation.") },
  "/privacy-policy": { image: card("privacy-policy", "Privacy Policy, on the ADDD card.") },
  "/terms": { image: card("terms", "Terms and Conditions, on the ADDD card.") },
};

/** A report's cover, whole, centred on the site's paper ground at the sharing size (Sanity's image service lays it out).
    The address is written here, not by the image builder: given a width and a height it adds a crop (rect) to the
    picture's shape, from the cover's own dimensions, which cut through the cover. */
export const reportShareImage = (cover: SanityImage, title: string): ShareImage => ({
  src: `${urlFor(cover).url().split("?")[0]}?${new URLSearchParams({ w: "1200", h: "630", fit: "fill", bg: "f3f3f1", auto: "format" })}`,
  width: 1200,
  height: 630,
  alt: `The cover of ${title}, an ADDD report.`,
});
