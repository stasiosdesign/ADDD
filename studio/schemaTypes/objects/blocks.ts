import {defineField, defineType, type Path} from 'sanity'
import {BlockContentIcon} from '@sanity/icons/BlockContent'
import {CommentIcon} from '@sanity/icons/Comment'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {LinkIcon} from '@sanity/icons/Link'
import {ListIcon} from '@sanity/icons/List'
import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {FolderIcon} from '@sanity/icons/Folder'
import {TagIcon} from '@sanity/icons/Tag'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {BlockItem} from '@stasiosdesign/sanity-cms'
import {buttonField, hrefField, imageField, linesField, retired, textField} from '../shared/fields'

/* The repeatable blocks of the pages: each a framed block in its list, edited
   within the page (BlockItem), never a CMS collection of its own. A page's
   list of them replaces the page's own list once it has any; while it is
   empty the page keeps the blocks it was built with. */

/* What each list leaves out of its blocks (the audit of 2026-11-29): the
   parts of a shared block (a card, a step, a price card) that the list's
   place on the page never shows, hidden in that list's blocks only, so an
   editor sees the parts that reach the page. Keyed by the page document's
   type and the list's path; a list not here shows every part. A part
   hidden here keeps whatever it holds. */
const CARD_EXTRAS = ['number', 'tagline', 'linkLabel', 'image']
const OMITS: Record<string, string[]> = {
  // cards (tile)
  'aboutPage.perspective.tiles': ['number', 'tagline', 'image'],
  'aboutPage.work.paths': ['number', 'image'],
  'advisoryPage.structure.tiles': CARD_EXTRAS,
  'advisoryPage.impact.tiles': ['linkLabel', 'image'],
  'beforeRevitPage.problem.tiles': CARD_EXTRAS,
  'beforeRevitPage.scope.areas': CARD_EXTRAS,
  'beforeRevitPage.output.deliverables': CARD_EXTRAS,
  'beforeRevitPage.why.points': CARD_EXTRAS,
  'blueprintPage.benefits.tiles': CARD_EXTRAS,
  // the cost cards draw a figure of their own in place of a picture
  // (2026-11-30: cost-figures.js); their pictures stay in the datasets
  'homePage.cost.cards': ['number', 'tagline', 'linkLabel', 'image'],
  'licensingAuditPage.problem.tiles': CARD_EXTRAS,
  'licensingAuditPage.scope.areas': CARD_EXTRAS,
  'licensingAuditPage.outcomes.items': CARD_EXTRAS,
  'licensingAuditPage.why.points': CARD_EXTRAS,
  // the template's lists, retired 2026-11-30
  'licensingAuditPage.fit.tiles': ['number', 'tagline', 'image'],
  'licensingAuditPage.fit.alternatives': ['number', 'tagline', 'image'],
  'licensingAuditPage.next.tiles': ['number', 'tagline', 'image'],
  'techFirmsPage.why.tiles': ['tagline', 'linkLabel'],
  'workshopPage.symptoms.tiles': CARD_EXTRAS,
  'workshopPage.pricing.tiles': CARD_EXTRAS,
  // steps
  'homePage.approach.steps': ['label'],
  'homePage.howWeWork.steps': ['label'],
  // price cards: the pricing panels, and the partnerships' folders
  'workshopPage.pricing.cards': ['audience', 'conditions'],
  'beforeRevitPage.pricing.cards': ['audience', 'conditions'],
  // the one price card (2026-11-30): its button opens the booking calendar,
  // so it has no link of its own
  'workshopPage.pricing': ['audience', 'conditions', 'href'],
  'beforeRevitPage.pricing': ['audience', 'conditions', 'href'],
  'advisoryPage.pricing.cards': ['audience', 'conditions'],
  'techFirmsPage.options.cards': ['badge', 'pricePrefix', 'price', 'priceSuffix', 'href'],
  'techFirmsPage.more.cards': ['badge', 'pricePrefix', 'price', 'priceSuffix', 'href'],
}

/** Hidden in the blocks of a list that leaves this part out (OMITS) */
const omitted =
  (part: string) =>
  ({document, path}: {document?: {_type?: string}; path: Path}) => {
    // the block's field: [...the list's path, the block, the part]
    const list = path.slice(0, -2).filter((segment) => typeof segment === 'string').join('.')
    return OMITS[`${document?._type}.${list}`]?.includes(part) ?? false
  }

/** A part of a block that some lists leave out */
const optional = <T extends object>(part: string, field: T): T => ({...field, hidden: omitted(part)})

/* The cards whose text link leads where the card says (2026-11-29): until
   then each list's links were fixed by the card's place in it, so moving a
   card moved its words and left its address behind. Empty, a card's link
   keeps the page it led to before. */
const LINKED = ['aboutPage.perspective.tiles', 'aboutPage.work.paths', 'licensingAuditPage.fit.alternatives', 'licensingAuditPage.next.tiles']
const linked = ({document, path}: {document?: {_type?: string}; path: Path}) =>
  !LINKED.includes(`${document?._type}.${path.slice(0, -2).filter((segment) => typeof segment === 'string').join('.')}`)

/** A card in a grid: a title and a line of text, with an optional tagline, number, picture and text link */
export const tile = defineType({
  name: 'tile',
  title: 'Card',
  type: 'object',
  icon: BlockElementIcon, // (2026-11-30: a plain square read as an unticked checkbox beside every card)
  components: {item: BlockItem},
  fields: [
    optional('number', defineField({name: 'number', title: 'Number', type: 'string', description: 'E.g. 01.'})),
    optional('tagline', defineField({name: 'tagline', title: 'Tagline', type: 'string'})),
    defineField({name: 'title', title: 'Title', type: 'string'}),
    textField(),
    optional('linkLabel', defineField({name: 'linkLabel', title: 'Link text', type: 'string'})),
    {...hrefField('A page, like /about, or a full web address. Leave empty for its usual page.', 'href', 'Link'), hidden: linked},
    optional('image', imageField()),
  ],
  preview: {select: {title: 'title', subtitle: 'text', media: 'image'}},
})

/** One step of a numbered or labelled sequence: its label, title and text */
export const step = defineType({
  name: 'step',
  title: 'Step',
  type: 'object',
  icon: ListIcon,
  components: {item: BlockItem},
  fields: [
    optional('label', defineField({name: 'label', title: 'Label', type: 'string', description: 'E.g. “Week 1”.'})),
    defineField({name: 'title', title: 'Title', type: 'string'}),
    textField(),
  ],
  preview: {select: {title: 'title', subtitle: 'label'}},
})

/* The lists whose questions may be answered in points instead of text
   (2026-11-30): the Home page's, where "Who is this for?" and "Who is this
   not for?" are answered in points, now in the same list as the rest */
const POINTS = ['homePage.fit.faq']
const noPoints = ({document, path}: {document?: {_type?: string}; path: Path}) =>
  !POINTS.includes(`${document?._type}.${path.slice(0, -2).filter((segment) => typeof segment === 'string').join('.')}`)

/** One question of a FAQ and its answer */
export const faqItem = defineType({
  name: 'faqItem',
  title: 'Question',
  type: 'object',
  icon: HelpCircleIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'question', title: 'Question', type: 'string'}),
    defineField({name: 'answer', title: 'Answer', type: 'text', rows: 3}),
    {...linesField('points', 'Answer as points', 'Instead of the answer: one point per line.'), hidden: noPoints},
  ],
  preview: {
    select: {title: 'question', answer: 'answer', points: 'points'},
    prepare: ({title, answer, points}) => ({title, subtitle: answer || ((points ?? []) as string[]).join(' · ')}),
  },
})

/** A testimonial: the quote, who said it, and their practice’s logo */
export const quote = defineType({
  name: 'quote',
  title: 'Quote',
  type: 'object',
  icon: CommentIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'quote', title: 'Quote', type: 'text', rows: 3, description: 'Without quotation marks.'}),
    defineField({name: 'name', title: 'Name', type: 'string'}),
    defineField({name: 'role', title: 'Role', type: 'string', description: 'Role and practice.'}),
    defineField({
      name: 'client',
      title: 'Logo',
      type: 'reference',
      description: 'The practice’s logo, from the logo strip’s clients.',
      to: [{type: 'client'}],
    }),
  ],
  preview: {select: {title: 'name', subtitle: 'quote'}},
})

/** A price card: the offer, its price and what it includes */
export const priceCard = defineType({
  name: 'priceCard',
  title: 'Price card',
  type: 'object',
  icon: TagIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string'}),
    optional('audience', defineField({name: 'audience', title: 'Best suited to', type: 'text', rows: 2})),
    optional('badge', defineField({name: 'badge', title: 'Badge', type: 'string'})),
    defineField({name: 'subtitle', title: 'Line under the title', type: 'text', rows: 2}),
    optional('pricePrefix', defineField({name: 'pricePrefix', title: 'Before the price', type: 'string', description: 'E.g. “From”.'})),
    optional('price', defineField({name: 'price', title: 'Price', type: 'string', description: 'E.g. “£1,995”.'})),
    optional('priceSuffix', defineField({name: 'priceSuffix', title: 'After the price', type: 'string', description: 'E.g. “/mo”.'})),
    defineField({name: 'note', title: 'Note under the price', type: 'string'}),
    defineField({name: 'includesLabel', title: 'List heading', type: 'string', description: 'E.g. “Includes”.'}),
    linesField('includes', 'What it includes'),
    optional('conditions', defineField({name: 'conditions', title: 'Conditions', type: 'text', rows: 2})),
    buttonField(),
    optional('href', hrefField('Leave empty for its usual page.', 'href', 'Button link')),
  ],
  preview: {select: {title: 'title', subtitle: 'price'}},
})

/**
 * A folder of a deck (ServiceDeck.astro, DeckFolder.astro): the card's
 * small label, title and line, the format beside its number, the kind in
 * the pill at its foot, the lines on the sheet showing through its notch,
 * and where it leads. The Home page's routes, each a service.
 */
const folderFields = () => [
  defineField({name: 'title', title: 'Title', type: 'string'}),
  textField(),
  defineField({name: 'format', title: 'Format', type: 'string', description: 'Beside the number, e.g. “Half a day”.'}),
  defineField({name: 'kind', title: 'Type', type: 'string', description: 'The tag at the foot, e.g. “Workshop”.'}),
  linesField('covers', 'Sheet lines', 'The lines on the paper showing inside the folder.'),
]

export const routeCard = defineType({
  name: 'routeCard',
  title: 'Folder',
  type: 'object',
  icon: FolderIcon,
  components: {item: BlockItem},
  // the Home page's services: their tagline was never drawn, and their kind
  // pill repeated the title (taken out 2026-11-30); both kept, hidden
  fields: [
    retired(defineField({name: 'tagline', title: 'Tagline', type: 'string'})),
    ...folderFields().map((field) => (field.name === 'kind' ? retired(field) : field)),
    hrefField('E.g. /workshops-audits.'),
  ],
  preview: {select: {title: 'title', subtitle: 'format'}},
})

/** A folder that opens a paper on its page (the Workflow Workshop’s outcomes, the AEC Tech Partners’ partnerships): routeCard without a destination */
export const folderCard = defineType({
  name: 'folderCard',
  title: 'Folder',
  type: 'object',
  icon: FolderIcon,
  components: {item: BlockItem},
  fields: folderFields(),
  preview: {select: {title: 'title', subtitle: 'kind'}},
})

/** A text link: its words and where it leads (the footer’s columns, the navigation’s links) */
export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'label', title: 'Text', type: 'string', validation: (rule) => rule.required()}),
    hrefField(),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})

/** A row of a comparison table: what is compared, and each side’s answer */
export const compareRow = defineType({
  name: 'compareRow',
  title: 'Row',
  type: 'object',
  icon: BlockContentIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'label', title: 'What is compared', type: 'string'}),
    defineField({name: 'ours', title: 'ADDD', type: 'string'}),
    defineField({name: 'others', title: 'Other', type: 'string'}),
  ],
  preview: {select: {title: 'label', subtitle: 'ours'}},
})

/** A panel under a price card leading on to another service (2026-11-30):
    the question over it, its title, a line, and its button. Until then the
    Workflow Workshop's was the second of its "price cards", and Early Stage
    Design's second panel five fields of its own beside them. */
export const nextPanel = defineType({
  name: 'nextPanel',
  title: 'Next step',
  type: 'object',
  icon: ArrowRightIcon,
  components: {item: BlockItem},
  fields: [
    defineField({name: 'kicker', title: 'Question', type: 'string', description: 'Over the title, e.g. “Not sure where the problem lies?”'}),
    defineField({name: 'title', title: 'Title', type: 'string'}),
    textField(undefined, 'text', 'Text', 2),
    buttonField(),
    hrefField('A page, like /technology-blueprint, or a full web address.'),
  ],
  preview: {select: {title: 'title', subtitle: 'kicker'}},
})
