// Checks data/articles. Run after every edit: node scripts/check-articles.mjs
// Prints each problem and exits 1 if there are any. Needs nothing installed.
// Add --links to also open every source of the newest article.
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// The allowed names live in the code, so read them from there instead of repeating them.
const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);
const TOPICS = quoted(read('lib/articles.ts').match(/ARTICLE_TOPICS = \[([^\]]+)\]/)[1]);
const PHOTOS = [...read('lib/photos.ts').matchAll(/^ {2}'?([a-z-]+)'?: \{\n {4}alt:/gm)].map((m) => m[1]).filter((id) => id !== 'hero' && id !== 'grass');
const slugs = (file) => [...read(file).matchAll(/^ {4}slug: '([^']+)'/gm)].map((m) => m[1]);
const files = readdirSync(new URL('data/articles/', root)).filter((f) => !f.startsWith('.'));

/** Pages that will still be there in a year. Single tryouts, posts and tournaments come and go. */
const PAGES = new Set([
  ...['/', '/posts', '/pickup', '/tournaments', '/players', '/coaches', '/guides', '/articles', '/contact', '/auth/signup'],
  ...slugs('lib/guides.ts').map((s) => `/guides/${s}`),
  ...[...slugs('lib/options.ts'), ...slugs('lib/leagues.ts'), 'boys', 'girls'].map((s) => `/tryouts/${s}`),
  ...Array.from({ length: 14 }, (_, i) => `/tryouts/u${i + 6}`),
  ...files.map((f) => `/articles/${f.replace(/\.json$/, '')}`),
]);

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const isDay = (d) => /^20\d\d-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d) && d <= today;
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const plain = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '');

const problems = [];
const articles = [];

for (const file of files) {
  const slug = file.replace(/\.json$/, '');
  const fail = (message) => problems.push(`${file}: ${message}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)+\.json$/.test(file) || slug.length > 70) fail('name it with lowercase words and dashes, 70 letters at most, ending in .json');
  let a;
  try {
    a = JSON.parse(read(`data/articles/${file}`));
  } catch (error) {
    fail(`is not valid JSON: ${error.message}`);
    continue;
  }

  const extra = Object.keys(a).filter((k) => !['title', 'description', 'intro', 'topic', 'photo', 'published', 'updated', 'body', 'sources'].includes(k));
  if (extra.length) fail(`unknown fields: ${extra.join(', ')}`);
  const sized = (key, min, max) => {
    if (typeof a[key] !== 'string' || a[key] !== a[key].trim() || a[key].length < min || a[key].length > max) {
      fail(`${key} must be ${min} to ${max} characters, and is ${a[key]?.length ?? 'missing'}`);
    }
  };
  sized('title', 20, 75);
  sized('description', 110, 158);
  sized('intro', 60, 230);
  if (!TOPICS.includes(a.topic)) fail(`topic must be one of ${TOPICS.join(', ')}`);
  if (!PHOTOS.includes(a.photo)) fail(`photo must be one of ${PHOTOS.join(', ')}`);
  if (!isDay(a.published ?? '')) fail('published must be a real date, not in the future');
  if (a.updated !== undefined && (!isDay(a.updated) || a.updated <= a.published)) fail('updated must be a real date after published');

  // Everything a reader sees, so the checks below miss nothing.
  const text = [a.title, a.description, a.intro].filter((t) => typeof t === 'string');
  const isText = (t) => typeof t === 'string' && t.trim().length > 0;
  let headings = 0;
  if (!Array.isArray(a.body) || !a.body.length) fail('body is missing');
  else {
    if (typeof a.body[0] !== 'string') fail('body must open with a paragraph');
    a.body.forEach((block, i) => {
      const where = `body[${i}]`;
      if (typeof block === 'string') {
        if (words(block) > 95) fail(`${where} is ${words(block)} words long; split it`);
        return text.push(block);
      }
      const keys = Object.keys(block ?? {});
      const [kind] = keys;
      if (keys.length !== 1) return fail(`${where} must have exactly one of h2, list, steps or table`);
      if (kind === 'h2') {
        headings++;
        if (!isText(block.h2) || block.h2.length > 70) return fail(`${where} needs a heading of 70 characters at most`);
        if (/[*[\]]/.test(block.h2)) fail(`${where}: no bold or links in headings`);
        if (i === a.body.length - 1 || a.body[i + 1]?.h2) fail(`${where}: nothing under this heading`);
        text.push(block.h2);
      } else if (kind === 'list' || kind === 'steps') {
        const list = block[kind];
        if (!Array.isArray(list) || list.length < 2 || !list.every(isText)) return fail(`${where} needs at least two lines of text`);
        text.push(...list);
      } else if (kind === 'table') {
        const { head, rows } = block.table ?? {};
        if (!Array.isArray(head) || head.length < 2 || head.length > 4 || !head.every(isText)) return fail(`${where} needs 2 to 4 column names`);
        if (!Array.isArray(rows) || rows.length < 2 || !rows.every((r) => Array.isArray(r) && r.length === head.length && r.every(isText))) {
          return fail(`${where}: every row needs ${head.length} filled cells`);
        }
        text.push(...head, ...rows.flat());
      } else fail(`${where}: "${kind}" isn't a kind of block`);
    });
    if (headings < 3) fail('needs at least three headings');
  }

  const all = text.join('\n');
  const count = words(plain(all));
  if (count < 380 || count > 1100) fail(`is ${count} words; keep it between 380 and 1100`);
  if (/[—–]|--/.test(all)) fail('has a long dash; use a comma, a period or "to"');
  if (/['"]/.test(all)) fail('has straight quotes; use ’ “ ”');
  if (/<[a-z/]|&[a-z]+;/i.test(all)) fail('has HTML in it');
  if (/[\w.+-]+@[\w-]+\.\w|\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/.test(all)) fail('leave out emails and phone numbers');
  if (/\*\*/.test(all.replace(/\*\*[^*]+\*\*/g, ''))) fail('has bold that never closes');

  const links = [...all.matchAll(/\[([^\]]+)\]\(([^)]*)\)/g)].map((m) => m[2]);
  for (const href of links) {
    if (href.startsWith('/') ? !PAGES.has(href.split('?')[0]) : !/^https:\/\/[^\s]+$/.test(href)) fail(`links to ${href}, which isn't a lasting page`);
    if (href === `/articles/${slug}`) fail('links to itself');
  }
  if (!links.some((href) => href.startsWith('/'))) fail('needs a link to another page on the site');

  if (!Array.isArray(a.sources) || !a.sources.length) fail('needs at least one source');
  else {
    for (const s of a.sources) {
      if (!isText(s?.name) || !/^https?:\/\/[^\s]+$/.test(s?.url ?? '')) fail('every source needs a name and a web address');
      if (/socal-or\.org/.test(s?.url ?? '')) fail('this site can’t be its own source');
    }
    if (new Set(a.sources.map((s) => s.url)).size !== a.sources.length) fail('lists the same source twice');
  }
  articles.push({ slug, ...a });
}

const same = (key, label) => {
  const seen = new Map();
  for (const a of articles) {
    const value = String(a[key]).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(value)) problems.push(`${a.slug}: same ${label} as ${seen.get(value)}`);
    seen.set(value, a.slug);
  }
};
same('title', 'title');
same('description', 'description');

// Two in a row with one photo look like a mistake on the articles page.
const sorted = [...articles].sort((a, b) => String(b.published).localeCompare(String(a.published)) || a.slug.localeCompare(b.slug));
sorted.slice(1).forEach((a, i) => {
  if (a.photo === sorted[i].photo) problems.push(`${sorted[i].slug}: same photo as ${a.slug}, the article before it`);
});

if (process.argv.includes('--links') && sorted[0]) {
  for (const { url } of sorted[0].sources ?? []) {
    try {
      const reply = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(25_000) });
      if (!reply.ok) problems.push(`${sorted[0].slug}: ${url} answered ${reply.status}`);
    } catch (error) {
      problems.push(`${sorted[0].slug}: ${url} would not open (${error.message})`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${articles.length} articles are valid. Newest: ${sorted[0].published}, ${sorted[0].slug}`);
console.log(`Photos used lately: ${sorted.slice(0, 4).map((a) => a.photo).join(', ')}`);
console.log(sorted.some((a) => a.published === today) ? 'Published today: yes' : 'Published today: no');
