/* Where the site's pictures show, and so the pixels each needs (the image
   audit, 2026-11-30). One entry per placement: the site's srcset and sizes
   (responsive.ts) and the Studio's recommendations for its fields
   (studio/project.ts, images) both come from here, so the site asks for
   what the Studio tells the editor to upload.

   The method (the CMS package's, README "Image guidance"):
   - width: the placement's widest on a tablet or desktop, in CSS px, up to a
     1920px window (past it the site's scaling stops growing), and phone: its
     widest below 768. Both are the part of the picture shown: a picture
     cropped by object-fit: cover counts the width the crop takes from it.
   - It needs max(width × 2, phone × 3) source pixels across (sharp screens
     draw each CSS pixel with 2, phones with 3), rounded up, never more than
     its kind's ceiling (a wide photograph 3200), never more than the source:
     needOf below, the same formula and rounding as the package's needOf
     (its src/lib/images.ts), which the Studio recommends from.
   - sizes: in each of the site's ranges, the largest share of the window
     the picture takes, so a browser never picks a copy too small for it.

   Measured by scripts/images/audit.mjs at 15 window widths, every page;
   re-run it after a layout change (README, "Images") and update a
   placement whose box has moved. */

export type ImageKind = "full" | "wide" | "photo" | "portrait" | "card" | "thumbnail" | "avatar" | "logo" | "icon" | "share";

export type Slot = {
  kind: ImageKind;
  /** Widest across, CSS px, on a tablet or desktop (windows 768–1920) */
  width: number;
  /** Widest across, CSS px, on a phone (below 768) */
  phone: number;
  /** The shape the site crops it to, width ÷ height, at its largest */
  aspect?: number;
  /** The sizes attribute */
  sizes: string;
  /** The Studio fields this placement shows (document type and path, list items as []) */
  fields?: string[];
};

export const SLOTS = {
  // About: the wide photograph under the opening (16:7, 16:9 on a tablet, 4:3 on a phone)
  aboutPhoto: { kind: "wide", width: 1835, phone: 803, aspect: 16 / 7, sizes: "(min-width: 992px) 97vw, (min-width: 768px) 93vw, 105vw", fields: ["aboutPage.hero.image"] },
  // About: the founder's portrait beside his story (4:5)
  aboutPortrait: { kind: "portrait", width: 596, phone: 455, aspect: 4 / 5, sizes: "(min-width: 992px) 32vw, (min-width: 768px) 53vw, (min-width: 480px) 87vw, 90vw", fields: ["aboutPage.founder.image"] },
  // A report's page: its cover, the printed copy at the top
  reportCover: { kind: "card", width: 596, phone: 455, sizes: "(min-width: 1920px) 25vw, (min-width: 992px) 32vw, (min-width: 768px) 53vw, (min-width: 480px) 87vw, 90vw", fields: ["report.cover"] },
  // Every report and newsletter card: the cover whole in its 4:3 frame (and its blurred ground)
  cardCover: { kind: "card", width: 368, phone: 459, sizes: "(min-width: 1920px) 21vw, (min-width: 992px) 20vw, (min-width: 768px) 28vw, (min-width: 480px) 60vw, 55vw", fields: ["report.cover"] },
  // A report as a publication (PublicationCard.astro: the homepage's Reports & Guides, the Reports & Guides page): the cover whole and upright in its panel (and its blurred ground)
  // (measured 2026-11-30 at 320–1920: the widest cover shown, contained in its panel)
  publicationCover: { kind: "card", width: 304, phone: 277, sizes: "(min-width: 992px) 16vw, (min-width: 768px) 30vw, 50vw", fields: ["report.cover"] },
  // A report's page: the row of inside pages
  // (2026-12-01) each three Grid Columns wide from 992px (report.css), four
  // across the frame: measured 221–367 at 992–1920, 310–350 on a tablet
  reportGallery: { kind: "card", width: 367, phone: 350, sizes: "(min-width: 1920px) 367px, (min-width: 992px) 23vw, (min-width: 768px) 41vw, 65vw", fields: ["report.gallery[]"] },
  // AEC Tech Partners: the problem cards' photographs
  partnerTile: { kind: "card", width: 467, phone: 544, sizes: "(min-width: 992px) 25vw, (min-width: 768px) 35vw, 71vw", fields: ["techFirmsPage.why.tiles[].image"] },
  // Home: the cost cards' photographs
  costCard: { kind: "card", width: 367, phone: 514, sizes: "(min-width: 1920px) 368px, (min-width: 992px) 23vw, (min-width: 768px) 33vw, 68vw", fields: ["homePage.cost.cards[].image"] },
  // Early Stage Design: the photograph beside "why"
  whyPhoto: { kind: "photo", width: 921, phone: 715, sizes: "(min-width: 992px) 48vw, (min-width: 768px) 93vw, (min-width: 480px) 94vw, 90vw", fields: ["beforeRevitPage.why.image"] },
  // Home: the credentials' photograph (4:5)
  // (2026-11-30, second pass) the tall photograph on Grid Columns 1–5, the
  // screen's width below 992px; and the far one, smaller, under the words
  credentialsPhoto: { kind: "photo", width: 560, phone: 350, aspect: 4 / 5, sizes: "(min-width: 1920px) 750px, (min-width: 992px) 39vw, 94vw", fields: ["homePage.credentials.image"] },
  credentialsFar: { kind: "photo", width: 450, phone: 260, aspect: 3 / 2, sizes: "(min-width: 1920px) 600px, (min-width: 992px) 31vw, (min-width: 768px) 46vw, 68vw", fields: ["homePage.credentials.imageSecond"] },
  // Ongoing Advisory: the themes' photographs
  advisoryTopic: { kind: "photo", width: 577, phone: 393, sizes: "(min-width: 992px) 31vw, (min-width: 768px) 49vw, 52vw", fields: ["advisoryPage.themes.photos[].image"] },
  // The practices' logos: the logo wall (Home, Technology Blueprint)
  clientLogo: { kind: "logo", width: 189, phone: 110, sizes: "(min-width: 1920px) 189px, (min-width: 992px) 12vw, (min-width: 768px) 14vw, (min-width: 480px) 22vw, 27vw", fields: ["client.logo"] },
  // ...in the testimonials
  testimonialLogo: { kind: "logo", width: 198, phone: 120, sizes: "(min-width: 1920px) 199px, (min-width: 992px) 13vw, (min-width: 768px) 14vw, (min-width: 480px) 23vw, 29vw", fields: ["client.logo"] },
  // ...and the row under Early Stage Design's opening
  practiceLogo: { kind: "logo", width: 137, phone: 89, sizes: "(min-width: 1920px) 138px, (min-width: 992px) 9vw, (min-width: 768px) 14vw, (min-width: 480px) 17vw, 21vw", fields: ["client.logo"] },
  // Contact: the portrait on the lanyard's pass (4:5)
  contactPortrait: { kind: "avatar", width: 125, phone: 125, aspect: 4 / 5, sizes: "(min-width: 1920px) 118px, (min-width: 992px) 9vw, (min-width: 768px) 15vw, (min-width: 480px) 24vw, 28vw", fields: ["contactPage.pass.portrait"] },
  // The small photograph in the booking buttons (a square of the button's height)
  bookingPhoto: { kind: "avatar", width: 64, phone: 48, aspect: 1, sizes: "64px", fields: ["homePage.booking.photo"] },
  // The Resources menu's tile: the featured report's cover, or its own picture
  navTile: { kind: "thumbnail", width: 256, phone: 150, sizes: "(min-width: 992px) 14vw, 40vw", fields: ["homePage.nav.reportTile.image"] },
  // A newsletter issue: its author's photograph on the card beside the text (a 4.5rem square on a phone)
  authorPhoto: { kind: "portrait", width: 440, phone: 76, aspect: 8 / 9, sizes: "(min-width: 992px) 23vw, 80px" },
  // Home: the marks among the approach's words
  stickyMark: { kind: "icon", width: 82, phone: 71, sizes: "(min-width: 1920px) 39px, (min-width: 992px) 4vw, (min-width: 768px) 9vw, (min-width: 480px) 14vw, 11vw", fields: ["homePage.approach.marks[].image"] },
  // The closing call to action's software marks (swapped by cta-tiles.js: one address each)
  ctaMark: { kind: "icon", width: 62, phone: 36, sizes: "62px", fields: ["homePage.closingCta.marks[].image"] },
  // Free Tech Stacks: a tool's mark (drawn on the stacks' canvas: one address each)
  stackMark: { kind: "icon", width: 40, phone: 24, sizes: "40px", fields: ["techStackStage.logo"] },
} as const satisfies Record<string, Slot>;

export type SlotName = keyof typeof SLOTS;

/** The most pixels a kind is worth (a wide photograph's 3200: a 1600px box on a sharp screen) */
const CEILING: Partial<Record<ImageKind, number>> = { full: 3840, wide: 3200 };
const roundUp = (n: number) => (n < 1000 ? Math.ceil(n / 10) * 10 : Math.ceil(n / 100) * 100);

/** The source pixels a placement needs across (the method above) */
export function needOf(slot: Slot): number {
  const need = roundUp(Math.max(slot.width * 2, slot.phone * 3));
  return Math.min(need, CEILING[slot.kind] ?? Infinity);
}
