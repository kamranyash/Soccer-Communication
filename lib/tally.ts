import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { ARTICLES, articlePath } from './articles';
import { CLUB_SLUGS } from './club-pages';
import { prisma } from './db';
import { parsePacific } from './format';
import { GUIDES } from './guides';
import { getListing, listingPath } from './listings';
import { REGIONS } from './options';
import { SITE_URL } from './site';
import { TOPICS } from './topics';
import { today } from './tournament-dates';

/**
 * Counts visits without cookies, IDs or IP addresses: each row is a day, a thing and a number,
 * so nothing here can be tied to a person. /privacy says so. Keep both true.
 */

const PAGES = new Set([
  '/', '/home', '/posts', '/players', '/coaches', '/pickup', '/tournaments', '/scrimmages', '/clubs', '/guides', '/articles', '/founder', '/contact',
  '/privacy', '/terms', '/photo-credits', '/auth/signin', '/auth/signup',
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  ...ARTICLES.map(articlePath),
  ...CLUB_SLUGS.map((slug) => `/clubs/${slug}`),
  ...REGIONS.map(({ slug }) => `/tournaments/in/${slug}`),
  ...[...REGIONS, ...TOPICS].map(({ slug }) => `/tryouts/${slug}`),
]);
const LISTS = ['posts', 'players', 'coaches', 'pickup', 'tournaments', 'scrimmages'];

/** The name a page is counted under. Pages about one person or post share a name, so nobody's views are kept. */
export function countedPage(path: string): string | null {
  const clean = path.replace(/\/+$/, '') || '/';
  if (PAGES.has(clean)) return clean;
  const [, first, ...rest] = clean.split('/');
  if (first === 'profile') return '/profile';
  if (first === 'tryouts' && rest.length === 2) {
    const listing = getListing(rest[1]);
    return listing && listingPath(listing) === clean ? clean : null;
  }
  if (LISTS.includes(first) && rest.length === 1) return rest[0] === 'create' ? `/${first}/create` : `/${first}/*`;
  return null;
}

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'],
  [/(^|\.)yahoo\.com$/, 'Yahoo'],
  [/(^|\.)instagram\.com$|^ig$|^instagram$/, 'Instagram'],
  [/(^|\.)(facebook|messenger)\.com$|^fb$|^facebook$/, 'Facebook'],
  [/(^|\.)tiktok\.com$|^tiktok$/, 'TikTok'],
  [/(^|\.)reddit\.com$/, 'Reddit'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)(chatgpt|openai)\.com$/, 'ChatGPT'],
  [/^(t\.co|x\.com|twitter\.com)$/, 'X'],
];
const DIRECT = 'Direct';
const OTHER = 'Other sites';
/** Site names we don't know, per day. Past this they share one row, so nobody can fill the table. */
const MAX_NEW_SOURCES = 100;

const known = (name: string) => SOURCES.find(([pattern]) => pattern.test(name))?.[1];

async function sourceName(host: string, tag: string, day: string) {
  const named = known(tag) ?? known(host);
  if (named) return named;
  if (!host) return DIRECT;
  if (host.length > 60 || !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(host)) return OTHER;
  const used = await prisma.tally.count({ where: { day, kind: 'from' } });
  return used < MAX_NEW_SOURCES ? host.replace(/^www\./, '') : OTHER;
}

export type Hit = {
  path: string;
  /** Only on the first page of a visit. */
  visit?: { host: string; tag: string; phone: boolean };
};

export async function count({ path, visit }: Hit) {
  const page = countedPage(path);
  if (!page) return;
  const day = today();
  const rows: [string, string][] = [['page', page]];
  if (visit) {
    rows.push(['from', await sourceName(visit.host.toLowerCase(), visit.tag.toLowerCase(), day)]);
    rows.push(['device', visit.phone ? 'Phone' : 'Computer or tablet']);
  }
  await prisma.$executeRaw`
    INSERT INTO "Tally" ("day", "kind", "name", "count")
    VALUES ${Prisma.join(rows.map(([kind, name]) => Prisma.sql`(${day}, ${kind}, ${name}, 1)`))}
    ON CONFLICT ("day", "kind", "name") DO UPDATE SET "count" = "Tally"."count" + 1`;
}

/** Search engines, link previews and speed tests aren't visitors. */
export const isBot = (agent: string | null) =>
  !agent || /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|curl|python|scrap/i.test(agent);

// ---------------------------------------------------------------------------
// The numbers page. Its address holds a long random key, and this is that key's fingerprint,
// which can't be turned back into it. To make a new link, replace this with the SHA-256 of a new key.

const KEY_SHA256 = 'a2bf68bb7611c7c681540695e05242327915e39a4d92bcf0c9ff1c7b62e97cd3';

export const isKey = (key: string) =>
  timingSafeEqual(createHash('sha256').update(key).digest(), Buffer.from(KEY_SHA256, 'hex'));

const DAY_MS = 24 * 60 * 60 * 1000;

/** The last so many days, oldest first, ending today. */
export function lastDays(length: number) {
  const end = Date.parse(`${today()}T12:00:00Z`);
  return Array.from({ length }, (_, i) => new Date(end - (length - 1 - i) * DAY_MS).toISOString().slice(0, 10));
}

export async function readNumbers(length: number) {
  const days = lastDays(length);
  const since = new Date(Date.now() - length * DAY_MS);
  const [rows, first, joined] = await Promise.all([
    prisma.tally.findMany({ where: { day: { gte: days[0] } } }),
    prisma.tally.findFirst({ orderBy: { day: 'asc' }, select: { day: true } }),
    prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
  ]);
  const sum = (kind: string, day?: string) =>
    rows.filter((r) => r.kind === kind && (!day || r.day === day)).reduce((total, r) => total + r.count, 0);
  const top = (kind: string) => {
    const totals = new Map<string, number>();
    for (const r of rows) if (r.kind === kind) totals.set(r.name, (totals.get(r.name) ?? 0) + r.count);
    return [...totals].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  };
  return {
    byDay: days.map((day) => ({ day, visits: sum('from', day), views: sum('page', day) })),
    visits: sum('from'),
    views: sum('page'),
    sources: top('from'),
    devices: top('device'),
    pages: top('page').slice(0, 15).map((p) => ({ ...p, url: p.name.includes('*') ? null : `${SITE_URL}${p.name}` })),
    joined: joined.length,
    /** Sign-ups for every 100 visits, leaving out any from before visits were counted. */
    joinedPer100: first && sum('from') ? (joined.filter((u) => u.createdAt >= parsePacific(`${first.day}T00:00`)!).length / sum('from')) * 100 : null,
    /** Null until the first visit is counted. */
    since: first?.day ?? null,
  };
}
