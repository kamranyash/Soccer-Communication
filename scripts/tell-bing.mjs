// Tells Bing which tryout and article pages a commit added, changed or removed.
// Run it once that commit is live: node scripts/tell-bing.mjs [commit]
// Takes the newest commit if you leave it out. Add --list to only print the pages. Needs nothing installed.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const SITE = 'https://socal-or.org';
const root = new URL('../', import.meta.url);
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });

const args = process.argv.slice(2);
const listOnly = args.includes('--list');
const commit = git('rev-parse', '--verify', `${args.find((a) => !a.startsWith('--')) ?? 'HEAD'}^{commit}`).trim();
const touched = git('diff', '--name-only', `${commit}^`, commit, '--', 'data/tryouts.json', 'data/articles').split('\n').filter(Boolean);

// Region addresses live in the code, so read them from there instead of repeating them.
const options = readFileSync(new URL('lib/options.ts', root), 'utf8');
const regions = new Map([...options.matchAll(/^ {4}slug: '([^']+)',[\s\S]*?^ {4}name: '([^']+)'/gm)].map((m) => [m[2], m[1]]));
/** The same as slugFor in lib/club-pages.ts. */
const clubSlug = (name) =>
  name.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const pages = new Set();
const removed = new Set();

if (touched.includes('data/tryouts.json')) {
  const listings = (at) => new Map(JSON.parse(git('show', `${at}:data/tryouts.json`)).map((l) => [l.id, l]));
  const before = listings(`${commit}^`);
  const after = listings(commit);
  // Looking at a listing again and finding it unchanged only moves checkedOn, which isn't news.
  const said = (l) => l && JSON.stringify({ ...l, checkedOn: '' });
  for (const id of new Set([...before.keys(), ...after.keys()])) {
    if (said(before.get(id)) === said(after.get(id))) continue;
    for (const l of [before.get(id), after.get(id)].filter(Boolean)) {
      const region = `/tryouts/${regions.get(l.region)}`;
      (after.has(id) ? pages : removed).add(`${region}/${id}`);
      for (const page of ['/posts', '/clubs', region, `/clubs/${clubSlug(l.club)}`]) pages.add(page);
    }
  }
}

for (const file of touched.filter((f) => /^data\/articles\/[^/]+\.json$/.test(f))) {
  pages.add('/articles').add(`/articles/${file.slice('data/articles/'.length, -'.json'.length)}`);
}

const get = async (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });

try {
  const sitemap = await (await get(`${SITE}/sitemap.xml`)).text();
  const live = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  if (!live.size) throw new Error('the sitemap would not load');

  const found = [...pages].map((p) => SITE + p).filter((url) => live.has(url));
  // Bing also wants to hear about pages that are gone, so it can stop showing them.
  const gone = [...removed].map((p) => SITE + p).filter((url) => !live.has(url));
  const urlList = [...found, ...gone];
  const left = pages.size + removed.size - urlList.length;

  console.log(`${commit.slice(0, 7)}: ${found.length} new or changed, ${gone.length} gone${left ? `, ${left} left out (not in the sitemap, or not live yet)` : ''}`);
  if (listOnly) console.log(urlList.join('\n'));
  if (listOnly || !urlList.length) process.exit(0);

  const key = readdirSync(new URL('public/', root)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, 32);
  const reply = await get('https://www.bing.com/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList }),
  });
  if (![200, 202].includes(reply.status)) throw new Error(`Bing answered ${reply.status} ${await reply.text()}`);
  console.log(`Bing has them (${reply.status})`);
} catch (error) {
  console.error(`Bing wasn't told: ${error.message}\nThe site itself is fine, and Bing also finds pages through the sitemap.`);
  process.exit(1);
}
