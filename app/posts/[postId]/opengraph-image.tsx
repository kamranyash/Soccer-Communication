import { excerpt, formatDay, formatTime, joinParts } from '@/lib/format';
import { ogImage, ogSize } from '@/lib/og-image';
import { postTypeLabel, regionByName } from '@/lib/options';
import { getPost } from '@/lib/queries';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = 'Details of an open spot on SoCal Open Roster';

export default async function Image({ params }: { params: Promise<{ postId: string }> }) {
  const post = await getPost((await params).postId);
  if (!post) return new Response('Not found', { status: 404 });
  return ogImage({
    label: postTypeLabel(post.type),
    region: regionByName(post.region)?.slug,
    title: excerpt(post.title, 90),
    detail: excerpt(
      joinParts(
        post.date && `${formatDay(post.date)}, ${formatTime(post.date)}`,
        post.coach.club,
        post.location || post.region
      ).join(' · '),
      110
    ),
  });
}
