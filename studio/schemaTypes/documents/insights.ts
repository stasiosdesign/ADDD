import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {imageField} from '../shared/fields'
import {BeehiivAutomationInput} from '../../components/BeehiivAutomationInput'
import {FeaturedReportInput} from '../../components/FeaturedReportInput'

/* The site's one collection: reports (at /reports/<slug>, listed on the
   Reports page), shown as insight cards on the Reports page, in the home
   page's research slider and in the "related" sliders. (The newsletter's
   issues were a second collection until 2026-11-16: they come from
   beehiiv now, src/newsletter/beehiiv.ts, and are never written here.) */

/* The beehiiv automation a report's sign-ups start (2026-11-19): picked from
   beehiiv's own list, read live (studio/components/BeehiivAutomationInput.tsx,
   through the site's src/sanity/beehiiv/automations.ts). Until 19 Nov the
   list was typed here by hand; no report had one chosen. */

// A slug is the last part of the page's address, so it may only use lowercase
// letters, numbers and single hyphens
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const slugify = (input: string) =>
  input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
    .replace(/-+$/, '')

const slugField = () =>
  defineField({
    name: 'slug',
    title: 'Web address',
    type: 'slug',
    description: 'The end of the report’s address, e.g. “state-of-ai” for /reports/state-of-ai.',
    options: {source: 'title', maxLength: 96, slugify},
    validation: (rule) =>
      rule.required().custom((slug) =>
        !slug?.current || SLUG_PATTERN.test(slug.current)
          ? true
          : `Use lowercase letters, numbers and single hyphens only, e.g. “${slugify(slug.current) || 'the-report'}”`,
      ),
  })

/** The written text of a report or an issue: headings, paragraphs, lists and links */
const bodyField = (description?: string) =>
  defineField({
    name: 'body',
    title: 'Text',
    type: 'array',
    description,
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          {title: 'Paragraph', value: 'normal'},
          {title: 'Heading', value: 'h2'},
          {title: 'Subheading', value: 'h3'},
        ],
        lists: [
          {title: 'Bullets', value: 'bullet'},
          {title: 'Numbered', value: 'number'},
        ],
        marks: {
          decorators: [
            {title: 'Bold', value: 'strong'},
            {title: 'Italic', value: 'em'},
          ],
          annotations: [
            {
              name: 'link',
              title: 'Link',
              type: 'object',
              fields: [
                defineField({
                  name: 'href',
                  title: 'Web address',
                  type: 'url',
                  validation: (rule) => rule.required().uri({scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true}),
                }),
              ],
            },
          ],
        },
      }),
    ],
  })

/* The form (2026-11-30, at the user's word), in the order an editor makes
   a report: what every report has, at the top and open (each of these is
   filled on all nine reports so far); how it is got and its price; its
   page, open, in the order it is written; then what is rarely touched,
   folded: the partner panel and the card's older details. The web address
   sits under the title, where it is generated from it. The fields, their
   names and their data are as before; only their order and groups. */

/** A list of short lines, each its own entry */
const shortList = (name: string, title: string, description: string, fieldset: string) =>
  defineField({name, title, type: 'array', description, of: [defineArrayMember({type: 'string'})], fieldset})

export const report = defineType({
  name: 'report',
  title: 'Report',
  type: 'document',
  icon: DocumentTextIcon,
  fieldsets: [
    {name: 'page', title: 'Its page', description: 'The report’s own page.', options: {collapsible: true, collapsed: false}},
    {name: 'more', title: 'More', description: 'Rarely changed.', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    // What every report has
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required()}),
    slugField(),
    defineField({name: 'category', title: 'Category', type: 'string', description: 'The card’s label and the Reports page’s filter, e.g. “AI”, “BIM”.', validation: (rule) => rule.required()}),
    defineField({name: 'summary', title: 'Summary', type: 'text', rows: 2, description: 'On the card, above the price card, and in search results.'}),
    imageField('On the card, and as the printed copy at the top of its page.', 'cover', 'Cover'),
    defineField({name: 'format', title: 'What it is', type: 'string', description: 'E.g. “Report”, “Cheat sheet”; shown with the price.'}),
    defineField({name: 'publishedAt', title: 'Date', type: 'date', description: 'Sets the order: newest first.'}),
    // the report the Resources menu shows (2026-11-30): one at a time; the
    // switch asks before it replaces the one featured (FeaturedReportInput),
    // and publishing holds it (src/sanity/publish/index.ts)
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Shown in the Resources menu. One report at a time.',
      initialValue: false,
      components: {input: FeaturedReportInput},
      validation: (rule) =>
        rule
          .custom(async (value, context) => {
            if (!value) return true
            const id = String(context.document?._id ?? '').replace(/^drafts\./, '')
            const others = await context
              .getClient({apiVersion: '2025-02-19'})
              .fetch<string[]>('*[_type == "report" && featured == true && !(_id in [$id, $draft])].title', {id, draft: `drafts.${id}`})
            return others.length ? `“${others[0] || 'Untitled'}” is featured too. Publishing this one takes it off there.` : true
          })
          .warning(),
    }),

    // How it is got, and its price
    defineField({
      name: 'access',
      title: 'How to get it',
      type: 'object',
      options: {collapsible: true, collapsed: false},
      // A way to get it with nothing behind it (2026-12-01, the integrations
      // audit): the page can only send the reader to the Contact page, which
      // reads as a broken button ("data-shifts-2026" on staging: beehiiv,
      // with no form and no automation). A warning, so a draft can be saved.
      validation: (rule) =>
        rule
          .custom((access: {method?: string; beehiivAutomation?: {id?: string}; beehiivForm?: string; hubspotPortal?: string; hubspotForm?: string; href?: string} | undefined) => {
            const method = access?.method
            if (!method) return true
            if (method === 'beehiiv' && !access?.beehiivAutomation?.id && !access?.beehiivForm?.trim())
              return 'Choose a beehiiv automation or paste beehiiv’s form: without one, the button sends readers to the Contact page.'
            if (method === 'hubspot' && (!access?.hubspotPortal?.trim() || !access?.hubspotForm?.trim()))
              return 'Add the HubSpot portal and form IDs: without them, the button sends readers to the Contact page.'
            if ((method === 'buy' || method === 'link') && !access?.href?.trim())
              return 'Add the link: without it, the button sends readers to the Contact page.'
            return true
          })
          .warning(),
      fields: [
        defineField({
          name: 'method',
          title: 'How',
          type: 'string',
          options: {
            list: [
              {title: 'Sign up: beehiiv', value: 'beehiiv'},
              {title: 'Sign up: HubSpot', value: 'hubspot'},
              {title: 'Buy', value: 'buy'},
              {title: 'Link to another site', value: 'link'},
            ],
            layout: 'radio',
          },
          initialValue: 'beehiiv',
        }),
        // the beehiiv automation its sign-ups start, from beehiiv's live list
        // (2026-11-19): its ID is what the website sends; never shown on the site
        defineField({
          name: 'beehiivAutomation',
          title: 'beehiiv automation',
          type: 'object',
          description: 'Emails the report after sign-up. In beehiiv, its trigger must be “Added by API”.',
          fields: [
            defineField({name: 'id', title: 'Automation ID', type: 'string', readOnly: true}),
            defineField({name: 'name', title: 'Name when chosen', type: 'string', readOnly: true}),
          ],
          components: {input: BeehiivAutomationInput},
          hidden: ({parent}) => parent?.method !== 'beehiiv',
        }),
        defineField({
          name: 'href',
          title: 'Link',
          type: 'url',
          description: 'Where the button leads: the checkout or the other site. With an automation, the download offered after sign-up. Empty: the Contact page.',
          validation: (rule) => rule.uri({scheme: ['http', 'https'], allowRelative: true}),
          hidden: ({parent}) => parent?.method !== 'buy' && parent?.method !== 'link' && !(parent?.method === 'beehiiv' && parent?.beehiivAutomation?.id),
        }),
        defineField({
          name: 'beehiivForm',
          title: 'beehiiv form (older way)',
          type: 'string',
          description: 'The form’s ID, its address, or beehiiv’s embed code pasted whole; used only without an automation.',
          // shown again (2026-11-19): reports still use one
          hidden: ({parent}) => parent?.method !== 'beehiiv' && !parent?.beehiivForm,
        }),
        defineField({name: 'beehiivHeight', title: 'Form height', type: 'number', description: 'Pixels while the form loads (240 if empty); it then takes the form’s own height.', hidden: ({parent}) => !parent?.beehiivForm}),
        defineField({name: 'hubspotRegion', title: 'HubSpot region', type: 'string', options: {list: ['na1', 'eu1']}, hidden: ({parent}) => parent?.method !== 'hubspot'}),
        defineField({name: 'hubspotPortal', title: 'HubSpot portal ID', type: 'string', hidden: ({parent}) => parent?.method !== 'hubspot'}),
        defineField({name: 'hubspotForm', title: 'HubSpot form ID', type: 'string', hidden: ({parent}) => parent?.method !== 'hubspot'}),
        defineField({name: 'buttonLabel', title: 'Button text', type: 'string', description: 'Empty: the Reports page’s “Get it free” or “Buy now”.'}),
        defineField({name: 'note', title: 'Small print', type: 'text', rows: 2, description: 'At the foot of the price card.'}),
      ],
    }),
    defineField({name: 'price', title: 'Price', type: 'string', description: 'E.g. “£99”. Empty means free.'}),
    // (2026-11-30) titled "Old price" until then, which read as if the price
    // itself were out of date: it is the price before a discount
    defineField({name: 'wasPrice', title: 'Price before discount', type: 'string', description: 'Only for a report on offer: its usual price, struck through beside the price and as “Was £499” on the price card, e.g. “£499”. Empty: no discount shown.'}),

    // Its page, in the order it is written: what it is, what's in it, who
    // it's for and what they get, then what supports it
    defineField({name: 'standfirst', title: 'Intro', type: 'text', rows: 3, description: 'Under the title.', fieldset: 'page'}),
    shortList('facts', 'Facts', 'Under the intro, e.g. “380 pages”.', 'page'),
    defineField({name: 'coversLede', title: 'What’s inside: intro', type: 'text', rows: 3, fieldset: 'page'}),
    shortList('contents', 'What’s inside', 'Numbered; “Title — detail” adds a line under the title. Empty hides the section.', 'page'),
    defineField({name: 'audienceLede', title: 'Who it’s for: intro', type: 'text', rows: 2, fieldset: 'page'}),
    shortList('audience', 'Who it’s for', 'Empty hides the section.', 'page'),
    shortList('includes', 'What you get', 'The price card’s list; “Title — detail” adds a line under the title.', 'page'),
    defineField({name: 'highlightTitle', title: 'Highlight', type: 'string', description: 'A note under What’s inside.', fieldset: 'page'}),
    defineField({name: 'highlightText', title: 'Highlight text', type: 'text', rows: 2, fieldset: 'page'}),
    {...bodyField(), fieldset: 'page'},
    defineField({
      name: 'gallery',
      title: 'Inside pages',
      type: 'array',
      description: 'A row of pages from the report.',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
        }),
      ],
      options: {layout: 'grid'},
      fieldset: 'page',
    }),

    // Rarely touched
    defineField({
      name: 'partner',
      title: 'Partner panel',
      type: 'object',
      description: 'Under the price card. Empty heading hides it.',
      options: {collapsible: true, collapsed: true},
      fields: [
        defineField({name: 'kicker', title: 'Question', type: 'string'}),
        defineField({name: 'title', title: 'Heading', type: 'string'}),
        defineField({name: 'text', title: 'Text', type: 'text', rows: 3}),
        defineField({name: 'buttonLabel', title: 'Button text', type: 'string', description: 'Empty: the Reports page’s “Find out more”.'}),
        defineField({name: 'href', title: 'Link', type: 'url', description: 'Empty: the Contact page.', validation: (rule) => rule.uri({scheme: ['http', 'https'], allowRelative: true})}),
      ],
    }),
    defineField({name: 'author', title: 'Author', type: 'string', description: 'Given to search engines; on the card only when “What it is” is empty.', fieldset: 'more'}),
    defineField({name: 'readTime', title: 'Reading time', type: 'string', description: 'E.g. “12 min read”. On the card only when “What it is” is empty.', fieldset: 'more'}),
  ],
  orderings: [{title: 'Newest first', name: 'publishedAtDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'cover', featured: 'featured'},
    prepare: ({title, subtitle, media, featured}) => ({title, subtitle: featured ? ['★ Featured report', subtitle].filter(Boolean).join(' · ') : subtitle, media}),
  },
})
