import type { PhotoId } from './photos';

/**
 * Articles, one file each in data/articles. The file's name is the address, and the daily
 * job in docs/daily-articles.md adds one a day. Run `node scripts/check-articles.mjs` after any change.
 */
export const ARTICLE_TOPICS = ['Tryouts', 'Rules', 'Playing', 'Parents', 'Leagues', 'Tournaments', 'Pickup', 'Coaching'] as const;

/** Text can hold **bold** and [links](/posts). */
export type Block =
  | string
  | { h2: string }
  | { list: string[] }
  | { steps: string[] }
  | { table: { head: string[]; rows: string[][] } };

export type Article = {
  slug: string;
  title: string;
  /** For search results. */
  description: string;
  /** The short answer, up in the header. */
  intro: string;
  topic: (typeof ARTICLE_TOPICS)[number];
  photo: PhotoId;
  /** YYYY-MM-DD, Pacific. */
  published: string;
  /** Set when the facts change after it's published. */
  updated?: string;
  body: Block[];
  sources: { name: string; url: string }[];
};

// Webpack finds the files, so adding an article never means touching any code.
const files = (
  require as unknown as { context(dir: string, deep: boolean, match: RegExp): { keys(): string[]; (key: string): Omit<Article, 'slug'> } }
).context('../data/articles', false, /\.json$/);

/** Newest first. */
export const ARTICLES: Article[] = files
  .keys()
  // Each file is listed again under its full path.
  .filter((key) => key.startsWith('./'))
  .map((key) => ({ ...files(key), slug: key.slice(2, -5) }))
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
export const articlePath = (a: Article) => `/articles/${a.slug}`;
export const lastChanged = (a: Article) => a.updated ?? a.published;

/** What to read after this one: the same topic first, then the newest. */
export const readNext = (article: Article, count: number) => {
  const others = ARTICLES.filter((a) => a.slug !== article.slug);
  return [...others.filter((a) => a.topic === article.topic), ...others.filter((a) => a.topic !== article.topic)].slice(0, count);
};
