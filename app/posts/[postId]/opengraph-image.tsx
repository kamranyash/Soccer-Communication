import { excerpt, formatDay, formatTime, joinParts, sceneUrl } from '@/lib/format';
import { ogImage, ogSize } from '@/lib/og-image';
import { postTypeLabel, regionByName } from '@/lib/options';
import { getPost } from '@/lib/queries';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Details of an open spot on SoCal Open Roster';

export default async function Image({ params }: { params: { postId: string } }) {
  const post = await getPost(params.postId);
  if (!post) return new Response('Not found', { status: 404 });
  return ogImage({
    label: postTypeLabel(post.type),
    scene: sceneUrl(regionByName(post.region)?.slug, post.date),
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
