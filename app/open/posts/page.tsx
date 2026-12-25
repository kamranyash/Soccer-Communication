import KeepFresh from '@/components/KeepFresh';
import PostsList, { postsMetadata } from '@/components/lists/PostsList';
import { EVERYTHING } from '@/lib/list-params';

/** /posts for signed-out visitors, made ahead of time so it opens at once. next.config.js sends them here. */
export const revalidate = 60;
export const metadata = postsMetadata(EVERYTHING);

export default function OpenPosts() {
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <PostsList {...EVERYTHING} session={null} />
    </>
  );
}
