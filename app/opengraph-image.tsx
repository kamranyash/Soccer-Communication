import { ogImage, ogSize } from '@/lib/og-image';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'SoCal Open Roster: an empty shirt lit up on a field at dusk';

export default function Image() {
  return ogImage({
    title: 'Find your spot in SoCal club soccer',
    detail: 'Tryouts, guest spots, players and coaches',
  });
}
