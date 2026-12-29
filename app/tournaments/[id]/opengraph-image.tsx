import { excerpt, joinParts } from '@/lib/format';
import { ogImage, ogSize } from '@/lib/og-image';
import { regionByName } from '@/lib/options';
import { daysLabel, withYear } from '@/lib/tournament-dates';
import { getTournament } from '@/lib/tournaments';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = 'Details of a youth soccer tournament on SoCal Open Roster';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const t = await getTournament((await params).id);
  if (!t) return new Response('Not found', { status: 404 });
  return ogImage({
    label: 'Tournament',
    region: regionByName(t.region)?.slug,
    title: excerpt(withYear(t), 90),
    detail: excerpt(joinParts(daysLabel(t.starts, t.ends), t.place ?? t.region).join(' · '), 100),
  });
}
