import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import PostForm from '@/components/PostForm';
import { toPacificInput } from '@/lib/format';
import { getPost } from '@/lib/queries';
import { requireUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit post', robots: { index: false } };

export default async function EditPostPage({ params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const user = await requireUser(`/posts/${postId}/edit`);
  const post = await getPost(postId, user.id);
  if (!post || post.coachUserId !== user.id) notFound();

  const { id, type, title, description, location, region, needs, status } = post;
  return (
    <>
      <PageHeader title="Edit post" />
      <div className="panel relative z-10 mx-5 -mt-16 mb-12 sm:mx-auto sm:w-[calc(100%-4rem)] sm:max-w-3xl">
        <PostForm
          post={{ id, type, title, description, location, region, needs, status, date: toPacificInput(post.date) }}
        />
      </div>
    </>
  );
}
