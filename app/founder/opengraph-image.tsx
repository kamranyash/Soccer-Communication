import { FOUNDER } from '@/lib/founder';
import { ogImage, ogSize } from '@/lib/og-image';
import { SITE_NAME } from '@/lib/site';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = `${FOUNDER.name}, founder of ${SITE_NAME}`;

export default function Image() {
  return ogImage({ title: FOUNDER.name, detail: `Founder of ${SITE_NAME}` });
}
