import type { MetadataRoute } from 'next';
import { clubsWithTryouts, hasOwnPage } from '@/lib/club-pages';
import { ARTICLES, articlePath, lastChanged } from '@/lib/articles';
import { FOUNDER } from '@/lib/founder';
import { GUIDES } from '@/lib/guides';
import { findListings, listingPath } from '@/lib/listings';
import { REGIONS } from '@/lib/options';
import { anyGames } from '@/lib/games';
import { anyPlayers, listIndexable } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';
import { TOPICS } from '@/lib/topics';
import { listIndexableTournaments } from '@/lib/tournaments';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ posts, coaches, listings }, tournaments, players, games] = await Promise.all([
    listIndexable(),
    listIndexableTournaments(),
    anyPlayers(),
    anyGames(),
  ]);
  const found = listings.map((l) => ({ path: listingPath(l), region: l.region, updatedAt: new Date(l.checkedOn) }));
  const newest = (dates: Date[]) =>
    dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : undefined;

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/posts`, lastModified: newest([...posts, ...found].map((p) => p.updatedAt)) },
    ...(coaches.length ? [{ url: `${SITE_URL}/coaches`, lastModified: newest(coaches.map((c) => c.updatedAt)) }] : []),
    ...(players ? [{ url: `${SITE_URL}/players` }] : []),
    ...(games ? [{ url: `${SITE_URL}/pickup` }] : []),
    { url: `${SITE_URL}/tournaments` },
    ...REGIONS.flatMap(({ slug, name }) => {
      const local = tournaments.filter((t) => t.region === name);
      return local.length
        ? [{ url: `${SITE_URL}/tournaments/in/${slug}`, lastModified: newest(local.flatMap((t) => (t.checkedOn ? [new Date(t.checkedOn)] : []))) }]
        : [];
    }),
    { url: `${SITE_URL}/clubs`, lastModified: newest(found.map((l) => l.updatedAt)) },
    ...clubsWithTryouts()
      .filter(hasOwnPage)
      .map((c) => ({ url: `${SITE_URL}/clubs/${c.slug}`, lastModified: newest(c.listings.map((l) => new Date(l.checkedOn))) })),
    { url: `${SITE_URL}/guides` },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: new Date(g.checked) })),
    { url: `${SITE_URL}/articles`, lastModified: newest(ARTICLES.map((a) => new Date(lastChanged(a)))) },
    ...ARTICLES.map((a) => ({ url: `${SITE_URL}${articlePath(a)}`, lastModified: new Date(lastChanged(a)) })),
    { url: `${SITE_URL}${FOUNDER.path}` },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}/terms` },
    { url: `${SITE_URL}/auth/signup` },
    // Same rule as the region pages themselves: only list the ones with something on them.
    ...REGIONS.flatMap((region) => {
      const local = [...posts, ...coaches, ...found].filter((item) => item.region === region.name);
      return local.length
        ? [{ url: `${SITE_URL}/tryouts/${region.slug}`, lastModified: newest(local.map((i) => i.updatedAt)) }]
        : [];
    }),
    ...TOPICS.flatMap((topic) => {
      const matching = findListings(topic.filters);
      return matching.length
        ? [{ url: `${SITE_URL}/tryouts/${topic.slug}`, lastModified: newest(matching.map((l) => new Date(l.checkedOn))) }]
        : [];
    }),
    ...posts.map((p) => ({ url: `${SITE_URL}/posts/${p.id}`, lastModified: p.updatedAt })),
    ...found.map((l) => ({ url: `${SITE_URL}${l.path}`, lastModified: l.updatedAt })),
    ...tournaments.map((t) => ({ url: `${SITE_URL}/tournaments/${t.id}`, ...(t.checkedOn && { lastModified: new Date(t.checkedOn) }) })),
    ...coaches.map((c) => ({ url: `${SITE_URL}/coaches/${c.userId}`, lastModified: c.updatedAt })),
  ];
}
