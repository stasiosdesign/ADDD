/* The widths every srcset draws its copies from (the image audit,
   2026-11-30): one ladder, steps a little under 1.25x apart, so a browser's
   pick is never far above what it needs and the CDNs keep the same copies
   for every placement. Its own module, so the Visual editor's script
   (sanity/live-preview.ts) takes it without the library's list. */
export const LADDER = [160, 240, 320, 400, 480, 560, 640, 720, 800, 960, 1120, 1280, 1440, 1600, 1920, 2240, 2560, 2880, 3200, 3840];

/** The ladder up to a top width, and the top itself */
export function widthsUpTo(top: number, from = 160): number[] {
  const steps = LADDER.filter((w) => w >= from && w < top * 0.92);
  return [...steps, Math.round(top)];
}
