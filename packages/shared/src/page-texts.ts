/**
 * The texts of the public website that the agency edits in the Staff Portal (Website > Page texts): the home page's About, "why us"
 * and "how it works" sections, the About page, and the three legal pages. Each is one *field* with a dotted `key` that is also its
 * place in the website's dictionaries (`why.items.licensed.title`): the dictionary holds the built-in wording, the database holds
 * what staff wrote, and the website shows the database text in the visitor's language (English where a language has none).
 * One definition for the API (which keys it accepts), the Staff Portal (the screen) and the website (which texts it replaces).
 */

/** What a field holds. The Staff Portal names each kind in its own languages. */
export const pageTextKinds = ['title', 'subtitle', 'text', 'missionTitle', 'mission', 'visionTitle', 'vision', 'quote', 'quoteBy', 'body'] as const;
export type PageTextKind = (typeof pageTextKinds)[number];

export type PageTextField = {
  key: string;
  kind: PageTextKind;
  /** Which item or step of a list the field belongs to (1, 2, ...), so the screen can say "Step 2: Title". */
  item?: number;
  /** Rows of the text box. */
  rows: number;
  /** The words between *stars* are shown in colour in a heading. */
  accent?: boolean;
};

export type PageTextGroup = {
  id: string;
  /** Where the website shows the texts; `legal` groups are whole documents (empty until the owner provides the text). */
  page: 'home' | 'about' | 'legal';
  /** What the numbered fields are called in the Staff Portal. */
  itemLabel?: 'item' | 'step';
  fields: readonly PageTextField[];
};

const field = (key: string, kind: PageTextKind, rows = 1, more: { item?: number; accent?: boolean } = {}): PageTextField => ({ key, kind, rows, ...more });
const list = (prefix: string, ids: readonly string[], textRows = 2): PageTextField[] =>
  ids.flatMap((id, index) => [field(`${prefix}.${id}.title`, 'title', 1, { item: index + 1 }), field(`${prefix}.${id}.text`, 'text', textRows, { item: index + 1 })]);

export const pageTextGroups: readonly PageTextGroup[] = [
  { id: 'home-about', page: 'home', fields: [field('about.title', 'title', 1, { accent: true }), field('about.text', 'text', 5), field('about.mission', 'mission', 3)] },
  {
    id: 'home-why',
    page: 'home',
    itemLabel: 'item',
    fields: [field('why.title', 'title', 1, { accent: true }), ...list('why.items', ['licensed', 'support', 'halal', 'personal'])],
  },
  {
    id: 'home-how',
    page: 'home',
    itemLabel: 'step',
    fields: [field('how.title', 'title', 1, { accent: true }), field('how.subtitle', 'subtitle'), ...list('how.steps', ['choose', 'call', 'pay', 'prepare'])],
  },
  {
    id: 'about-page',
    page: 'about',
    fields: [
      field('aboutPage.subtitle', 'subtitle', 2),
      field('aboutPage.storyTitle', 'title', 1, { accent: true }),
      field('aboutPage.missionTitle', 'missionTitle'),
      field('aboutPage.mission', 'mission', 3),
      field('aboutPage.visionTitle', 'visionTitle'),
      field('aboutPage.vision', 'vision', 3),
      field('aboutPage.quote', 'quote', 2),
      field('aboutPage.quoteBy', 'quoteBy'),
    ],
  },
  { id: 'legal-terms', page: 'legal', fields: [field('legal.terms.body', 'body', 18)] },
  { id: 'legal-privacy', page: 'legal', fields: [field('legal.privacy.body', 'body', 18)] },
  { id: 'legal-refunds', page: 'legal', fields: [field('legal.refunds.body', 'body', 18)] },
];

/** Every field of every group, in screen order. */
export const pageTextFields: readonly PageTextField[] = pageTextGroups.flatMap((group) => group.fields);
export const pageTextKeys: readonly string[] = pageTextFields.map((item) => item.key);

export const isPageTextKey = (key: string): boolean => pageTextKeys.includes(key);
export const pageTextField = (key: string): PageTextField | undefined => pageTextFields.find((item) => item.key === key);

/** The legal pages and the field that holds each one's text (the website shows its note instead while it is empty). */
export const legalPages = ['terms', 'privacy', 'refunds'] as const;
export type LegalPage = (typeof legalPages)[number];
export const legalBodyKey = (page: LegalPage): string => `legal.${page}.body`;
/** A field whose text may be removed (the page then goes back to its note); every other field always keeps its English text. */
export const isOptionalPageText = (key: string): boolean => legalPages.some((page) => legalBodyKey(page) === key);
