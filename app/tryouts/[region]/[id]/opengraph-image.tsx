import { excerpt, formatDay, joinParts, sceneUrl } from '@/lib/format';
import { getListing, listingTitle, nextSession, sessionDate } from '@/lib/listings';
import { ogImage, ogSize } from '@/lib/og-image';
import { regionByName } from '@/lib/options';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Details of a club soccer tryout on SoCal Open Roster';

export default function Image({ params }: { params: { id: string } }) {
  const listing = getListing(params.id);
  if (!listing) return new Response('Not found', { status: 404 });
  const next = nextSession(listing);
  const date = sessionDate(next);
  const prefix = { on: '', from: 'Starting ', week: 'Week of ' }[listing.starts];
  return ogImage({
    label: 'Tryout',
    scene: sceneUrl(regionByName(listing.region)?.slug, date),
    title: excerpt(`${listing.club} ${listingTitle(listing)}`, 90),
    detail: excerpt(joinParts(`${prefix}${formatDay(date)}`, next.place ?? listing.region).join(' · '), 100),
  });
}
