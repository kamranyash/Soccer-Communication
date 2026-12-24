import type { MetadataRoute } from 'next';
import { listingPath } from '@/lib/listings';
import { REGIONS } from '@/lib/options';
import { listIndexable } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, coaches, listings } = await listIndexable();
  const found = listings.map((l) => ({ path: listingPath(l), region: l.region, updatedAt: new Date(l.checkedOn) }));
  const newest = (dates: Date[]) =>
    dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : undefined;

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/posts`, lastModified: newest([...posts, ...found].map((p) => p.updatedAt)) },
    { url: `${SITE_URL}/coaches`, lastModified: newest(coaches.map((c) => c.updatedAt)) },
    { url: `${SITE_URL}/players` },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/auth/signup` },
    // Same rule as the region pages themselves: only list the ones with something on them.
    ...REGIONS.flatMap((region) => {
      const local = [...posts, ...coaches, ...found].filter((item) => item.region === region.name);
      return local.length
        ? [{ url: `${SITE_URL}/tryouts/${region.slug}`, lastModified: newest(local.map((i) => i.updatedAt)) }]
        : [];
    }),
    ...posts.map((p) => ({ url: `${SITE_URL}/posts/${p.id}`, lastModified: p.updatedAt })),
    ...found.map((l) => ({ url: `${SITE_URL}${l.path}`, lastModified: l.updatedAt })),
    ...coaches.map((c) => ({ url: `${SITE_URL}/coaches/${c.userId}`, lastModified: c.updatedAt })),
  ];
}
