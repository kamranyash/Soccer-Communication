import type { Metadata } from 'next';
import Link from 'next/link';
import PostForm from '@/components/PostForm';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import { EmptyState } from '@/components/list-parts';
import { getOwnCoach } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Post an open spot', robots: { index: false } };

export default async function CreatePostPage() {
  const user = await requireUser('/posts/create');

  if (user.role !== 'COACH') {
    return (
      <div className="page py-12">
        <EmptyState
          title="Only coaches can post"
          action={<Link href="/posts" className="btn-primary">See tryouts</Link>}
        >
          {user.children
            ? 'You’re signed in as a parent. Coaches find your children through their profiles, so keep those up to date.'
            : 'You’re signed in as a player. Coaches find you through your profile, so keep that up to date.'}
        </EmptyState>
      </div>
    );
  }

  const coach = await getOwnCoach(user.id);

  return (
    <>
      <PageHeader title="Post an open spot" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        {user.emailVerified ? (
          <PostForm defaultRegion={coach?.region} />
        ) : (
          <VerifyNotice>Verify your email before you post.</VerifyNotice>
        )}
      </div>
    </>
  );
}
