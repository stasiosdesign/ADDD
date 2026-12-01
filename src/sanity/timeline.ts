/* A timeline as the Studio holds it (timelineField, 2026-11-17): one field
   per timeline, its stages each with a title, a length, an optional start,
   its timing words and its points. Laid out here once, for the page
   (StageTimeline.astro) and for the Visual editor's live drafts
   (live-preview.ts), so both draw it the same way.

   Lengths are drawn to scale: the chart is cut into half units (half a
   day, week or step), each stage's box spanning its length in them, so a
   stage of three weeks is three times as long as one of one. A stage with
   no start begins when the one before it ends.

   A point is its words alone (2026-12-01): its "who" (ADDD, your team,
   optional) is no longer read, the timeline showing what each stage
   delivers; the field is retired in the Studio, its values kept. */

export interface TimelineValue {
  unit?: string;
  stages?: { _key?: string; title?: string; length?: number; start?: number; when?: string; items?: { _key?: string; label?: string }[] }[];
}
export interface LaidOutStage {
  key?: string;
  title: string;
  when: string;
  items: { label: string }[];
  /** grid placement, in half units from 0 */
  start: number;
  span: number;
}

// the grid's resolution: half a unit
const STEPS = 2;
// (steps since 2026-11-30: a stage with no timing words is "Step 2", as a
// week's is "Week 2", so every stage has its label over its title)
const NAMES: Record<string, [string, string]> = { day: ['Day', 'Days'], week: ['Week', 'Weeks'], step: ['Step', 'Steps'] };
const tidy = (n: number) => String(Math.round(n * 2) / 2).replace(/\.5$/, '½');

export function layoutTimeline(value: TimelineValue | null | undefined): { units: number; stages: LaidOutStage[] } {
  const unit = value?.unit ?? 'week';
  let cursor = 0;
  const stages = (value?.stages ?? []).map((stage) => {
    const length = Math.max(0.5, Number(stage.length) || 1);
    const from = stage.start && stage.start >= 1 ? stage.start - 1 : cursor;
    cursor = from + length;
    const names = NAMES[unit];
    // its timing words, or the units it runs (Week 1, Weeks 2–4)
    const auto = !names ? '' : length <= 1 ? `${names[0]} ${tidy(from + 1)}` : `${names[1]} ${tidy(from + 1)}–${tidy(from + length)}`;
    return {
      key: stage._key,
      title: stage.title ?? '',
      when: stage.when?.trim() || auto,
      items: (stage.items ?? []).filter((item) => item.label).map((item) => ({ label: item.label ?? '' })),
      start: Math.round(from * STEPS),
      span: Math.max(1, Math.round(length * STEPS)),
    };
  });
  const units = Math.max(1, ...stages.map((s) => s.start + s.span));
  return { units, stages };
}

/* The timeline's columns (2026-11-30, the segmented bar): one per stage,
   its segment of the bar as long as its length, --tl-unit to a half unit,
   but never shorter than --tl-min (its words need the room); where the
   frame has more room than that, the columns share it out by length.
   Wider than the frame, the chart runs past it and is dragged
   (stage-timeline.js). Both set in stage-timeline.css; set on its track
   by the page and by the live preview, so both draw it the same way. */
export function timelineColumns(stages: Pick<LaidOutStage, 'span'>[]): string {
  return stages.map((s) => `minmax(max(var(--tl-min), calc(var(--tl-unit) * ${s.span})), ${s.span}fr)`).join(' ') || 'minmax(0, 1fr)';
}
