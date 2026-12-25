import { ogImage, ogSize } from '@/lib/og-image';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = 'SoCal Open Roster over a photo of a team training at night';

export default function Image() {
  return ogImage({
    title: 'Find your next game in SoCal',
    detail: 'Pickup games, tryouts and tournaments',
  });
}
