import {defineArrayMember, defineField, type ArrayRule} from 'sanity'
import {pageSection, SectionField} from '@stasiosdesign/sanity-cms'

/* The building blocks of the page documents (schemaTypes/pages): one section
   per part of a page, each a folded bar in the form (pageSection, the CMS
   foundation's convention for the Page editor), holding the few things the
   page's code no longer fixes: a tagline, a heading, a standfirst, the words
   on a button, a list of cards. Every page's own file is a list of these, so
   it reads as an outline of the page.

   No field is required: the site falls back to its own words for any field
   that is empty (src/sanity/defaults/), so clearing one changes nothing and
   a page never breaks. */
export {pageSection}

/** The small line above a heading (the tagline). */
export const taglineField = (description?: string, name = 'tagline', title = 'Tagline') =>
  defineField({name, title, type: 'string', description})

/** A heading. Text rather than a string where it is one (a field named
    heading or …Heading; the helper also makes labels, which stay strings)
    (2026-11-29), so an editor can
    press Enter where a line should end: the site keeps each break wherever
    every line fits on one line, and where one would not (a phone, as a
    rule) it lets the breaks go and balances the heading itself
    (src/scripts/line-breaks.js). The same value either way, a string, so
    the code on main reads it as before. */
export const headingField = (description?: string, name = 'heading', title = 'Heading') =>
  /heading$/i.test(name)
    ? defineField({name, title, type: 'text', rows: 2, description: description ?? 'Press Enter to start a new line.'})
    : defineField({name, title, type: 'string', description})

/** A standfirst or other short run of text, a few lines long. */
export const leadField = (description?: string, name = 'lede', title = 'Intro', rows = 3) =>
  defineField({name, title, type: 'text', rows, description})

/** A paragraph of text. */
export const textField = (description?: string, name = 'text', title = 'Text', rows = 4) =>
  defineField({name, title, type: 'text', rows, description})

/** The words on a button; where it leads stays in the site's code, so say so in the description. */
export const buttonField = (description?: string, name = 'button', title = 'Button text') =>
  defineField({name, title, type: 'string', description})

/** A picture, cropped and focused in the Studio. Alternative text is kept but hidden from the form for now. */
export const imageField = (description?: string, name = 'image', title = 'Picture') =>
  defineField({
    name,
    title,
    type: 'image',
    description,
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternative text',
        type: 'string',
        description: 'What the picture shows, for screen readers and search.',
        hidden: true,
      }),
    ],
  })

/**
 * A field the site no longer reads, kept out of the form (the audit of
 * 2026-11-29). Its words stay in the datasets: a field taken out of the
 * schema would show them as unknown fields on its document instead, and the
 * code on main may still read them. Fields no document holds were deleted.
 */
export const retired = <T extends object>(field: T): T => ({...field, hidden: true})

/**
 * A list's description. Until 2026-11-25 every list ended with how to use
 * it ("Click an entry to change it, drag it by its handle…"); removed with
 * most of the Studio's helper text, at the user's word: the lists show it.
 */
const withHow = (description?: string) => description || undefined

/** A list of blocks of one object type (a tile, a step, a question...), each edited in place. */
export const itemsField = (name: string, title: string, of: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description: withHow(description),
    of: [defineArrayMember({type: of})],
  })

/**
 * A timeline's stage details (StageTimeline.astro on the Workflow Workshop
 * and Technology Blueprint pages): for each stage, in the stages' order, its
 * timing and the more its block tells when opened.
 */
export const stageDetailsField = (description?: string) =>
  defineField({
    name: 'details',
    title: 'Stage details',
    type: 'array',
    description,
    of: [
      defineArrayMember({
        type: 'object',
        name: 'stageDetail',
        title: 'Stage detail',
        fields: [
          defineField({name: 'meta', title: 'Timing', type: 'string', description: 'E.g. “Weeks 2–4”.'}),
          defineField({name: 'more', title: 'More', type: 'text', rows: 3}),
        ],
        preview: {select: {title: 'meta', subtitle: 'more'}},
      }),
    ],
  })

/**
 * Where a link or button leads: a page of the site (/about), another site
 * (https://…), an email address (mailto:…) or a telephone number (tel:…).
 * A link to another site opens in a new tab.
 */
export const hrefField = (description = 'A page, like /about, or a full web address.', name = 'href', title = 'Link') =>
  defineField({
    name,
    title,
    type: 'url',
    description,
    validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel']}),
  })

/** A list of text links, each its words and where it leads (the link type, objects/blocks.ts). */
export const linksField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description: withHow(description),
    of: [defineArrayMember({type: 'link'})],
  })

/**
 * The page in the browser's tab and in search results (2026-11-16): its
 * title and its summary. Every page's first section, folded away.
 */
export const seoSection = () =>
  pageSection('seo', 'Search and sharing', 'How the page appears in search results and shared links.', [
    defineField({name: 'title', title: 'Title', type: 'string', description: 'Also the browser tab. Up to about 60 characters.'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3, description: 'The line under the title. Up to about 155 characters.'}),
  ])

/**
 * What each stage of a timeline holds (StageTimeline.astro, the staircase
 * on the Workflow Workshop, Technology Blueprint and AEC Tech Partners
 * pages): for each stage, in the stages' order, its points, each marked by
 * who does it, ADDD, your team, or optional.
 */
export const stageItemsField = (description?: string, name = 'stageItems', title = 'What each stage holds') =>
  defineField({
    name,
    title,
    type: 'array',
    description,
    of: [
      defineArrayMember({
        type: 'object',
        name: 'timelineStage',
        title: 'Stage',
        fields: [
          defineField({
            name: 'items',
            title: 'Points',
            type: 'array',
            of: [
              defineArrayMember({
                type: 'object',
                name: 'timelinePoint',
                title: 'Point',
                fields: [
                  defineField({name: 'label', title: 'Point', type: 'string'}),
                  defineField({
                    name: 'by',
                    title: 'Who',
                    type: 'string',
                    options: {list: [{title: 'ADDD', value: 'addd'}, {title: 'Your team', value: 'you'}, {title: 'Optional', value: 'optional'}], layout: 'radio', direction: 'horizontal'},
                    initialValue: 'addd',
                  }),
                ],
                preview: {select: {title: 'label', subtitle: 'by'}},
              }),
            ],
          }),
        ],
        preview: {
          select: {items: 'items'},
          prepare: ({items}) => ({title: ((items ?? []) as {label?: string}[]).map((i) => i.label).filter(Boolean).join(' · ') || 'Stage'}),
        },
      }),
    ],
  })

/**
 * A timeline (StageTimeline.astro, 2026-11-17, at the user's word): all of
 * it in one field, so the Visual editor selects it as one block and the
 * panel shows the whole of it. Each stage a row: its title, how long it
 * takes (its segment of the bar drawn to that length where there is room),
 * when it starts (after the one before, unless set), the small words over
 * its title, and its points: what the stage delivers. Every field is drawn
 * by the segmented bar (2026-11-30). A point's "who" (ADDD, your team,
 * optional) is retired since 2026-12-01, at the user's word: the timeline
 * shows what ADDD delivers, every point alike, and an optional point says
 * so in its words. Both datasets still hold its values, so it is hidden,
 * not deleted.
 */
export const timelineField = (description?: string) =>
  defineField({
    name: 'timeline',
    title: 'Timeline',
    type: 'object',
    description,
    options: {collapsible: false},
    fields: [
      defineField({
        name: 'unit',
        title: 'Unit',
        type: 'string',
        options: {list: [{title: 'Days', value: 'day'}, {title: 'Weeks', value: 'week'}, {title: 'Steps', value: 'step'}], layout: 'radio', direction: 'horizontal'},
        initialValue: 'week',
      }),
      defineField({
        name: 'stages',
        title: 'Stages',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'timelinePhase',
            title: 'Stage',
            fields: [
              defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
              defineField({
                name: 'length',
                title: 'Length',
                type: 'number',
                description: 'In the unit above. Sets how long the stage’s segment of the bar is drawn.',
                initialValue: 1,
                validation: (rule) => rule.required().min(0.5).max(52),
              }),
              defineField({
                name: 'start',
                title: 'Starts at',
                type: 'number',
                description: 'Leave empty to follow the stage before.',
                validation: (rule) => rule.min(1).max(52),
              }),
              defineField({
                name: 'when',
                title: 'Timing',
                type: 'string',
                description: 'The small words over the title. Leave empty to show it from the length and unit, e.g. “Weeks 2–4” or “Step 2”.',
              }),
              defineField({
                name: 'items',
                title: 'Points',
                type: 'array',
                of: [
                  defineArrayMember({
                    type: 'object',
                    name: 'timelinePhasePoint',
                    title: 'Point',
                    fields: [
                      defineField({name: 'label', title: 'Point', type: 'string'}),
                      retired(
                        defineField({
                          name: 'by',
                          title: 'Who',
                          type: 'string',
                          options: {list: [{title: 'ADDD', value: 'addd'}, {title: 'Your team', value: 'you'}, {title: 'Optional', value: 'optional'}], layout: 'radio', direction: 'horizontal'},
                        }),
                      ),
                    ],
                    preview: {select: {title: 'label'}},
                  }),
                ],
              }),
            ],
            preview: {
              select: {title: 'title', length: 'length', when: 'when', items: 'items'},
              prepare: ({title, length, when, items}) => ({
                title: title || 'Stage',
                subtitle: [when || (length ? `Length ${length}` : ''), ((items ?? []) as {label?: string}[]).map((i) => i.label).filter(Boolean).join(' · ')].filter(Boolean).join(' — '),
              }),
            },
          }),
        ],
      }),
    ],
  })

/**
 * The timeline's key under it, the words for who does what: retired
 * 2026-12-01 with the points' "who" (timelineField). Both datasets still
 * hold their words, so they are hidden, not deleted.
 */
export const timelineKeyFields = () => [
  defineField({name: 'keyAddd', title: 'Key: ADDD', type: 'string'}),
  defineField({name: 'keyYou', title: 'Key: your team', type: 'string'}),
  defineField({name: 'keyOptional', title: 'Key: optional', type: 'string'}),
].map(retired)

/** A list of lines of text (a check-list, the rows of a comparison side). */
export const linesField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description: withHow(description),
    of: [defineArrayMember({type: 'string'})],
  })

/** The hero most content pages open with: the tagline, the heading, the standfirst and two buttons. */
export const heroSection = (description: string, primary?: string, secondary?: string, more: ReturnType<typeof defineField>[] = []) =>
  pageSection('hero', 'Opening', description, [
    taglineField(),
    headingField(),
    leadField(),
    buttonField(primary, 'primaryButton', 'Main button text'),
    buttonField(secondary, 'secondaryButton', 'Second button text'),
    ...more,
  ])

/** The heading row most sections open with: a standfirst on the left, a tagline and heading on the right. */
export const sectionHead = (lede?: string) => [
  leadField(lede),
  taglineField(),
  headingField(),
]

/** A page's testimonial (the quote block), folded into a bar like the page's sections. */
export const quoteSection = (description?: string) =>
  defineField({
    name: 'quote',
    title: 'Quote',
    type: 'quote',
    description,
    options: {collapsible: true, collapsed: true},
    components: {field: SectionField},
  })

/**
 * A list the page sets out for a given number of blocks (2026-11-29): the
 * Studio holds it to that and says so, so an editor adds or takes away a
 * block and the page lays the rest out again.
 */
export const counted = <T extends object>(field: T, min: number, max: number, description: string): T => ({
  ...field,
  description,
  validation: (rule: ArrayRule<unknown[]>) => rule.min(min).max(max),
})

/**
 * A list the page draws block by block in places of its own, each block
 * with its own drawing or paper (2026-11-29): its blocks are changed in
 * place, never added, taken away or moved, since the page would pair a
 * block's words with another's drawing. The description says what each
 * block is paired with.
 */
export const placed = <T extends object>(field: T, description: string): T => ({
  ...field,
  description,
  options: {...(field as {options?: object}).options, sortable: false, disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy']},
})
