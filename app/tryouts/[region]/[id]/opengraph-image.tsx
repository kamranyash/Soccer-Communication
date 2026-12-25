import { excerpt, formatDay, joinParts } from '@/lib/format';
import { getListing, listingTitle, nextSession, sessionDate } from '@/lib/listings';
import { ogImage, ogSize } from '@/lib/og-image';
import { regionByName } from '@/lib/options';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = 'Details of a club soccer tryout on SoCal Open Roster';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const listing = getListing((await params).id);
  if (!listing) return new Response('Not found', { status: 404 });
  const next = nextSession(listing);
  const date = sessionDate(next);
  const prefix = { on: '', from: 'Starting ', week: 'Week of ' }[listing.starts];
  return ogImage({
    label: 'Tryout',
    region: regionByName(listing.region)?.slug,
    title: excerpt(`${listing.club} ${listingTitle(listing)}`, 90),
    detail: excerpt(joinParts(`${prefix}${formatDay(date)}`, next.place ?? listing.region).join(' · '), 100),
  });
}
