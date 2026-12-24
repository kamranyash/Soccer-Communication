import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { EmptyState } from '@/components/list-parts';
import { DateTile, PostType } from '@/components/cards';
import { isPast } from '@/lib/format';
import { listMyPosts } from '@/lib/queries';
import { requireUser } from '@/lib/session';
import DeletePostButton from './DeletePostButton';

export const metadata: Metadata = { title: 'My posts', robots: { index: false } };

export default async function MyPostsPage() {
  const user = await requireUser('/posts/my-posts');
  if (user.role !== 'COACH') redirect('/posts');
  const posts = await listMyPosts(user.id);

  return (
    <>
      <PageHeader
        title="My posts"
        actions={
          posts.length > 0 && (
            <Link href="/posts/create" className="btn-bib">
              Post an open spot
            </Link>
          )
        }
      />
      <div className="page relative z-10 -mt-16 max-w-5xl">

      {posts.length === 0 ? (
        <EmptyState
          title="You haven’t posted yet"
          action={<Link href="/posts/create" className="btn-primary">Post an open spot</Link>}
        >
          Add a tryout date or a guest spot you need filled. It goes live as soon as you publish.
        </EmptyState>
      ) : (
        <ul className="card divide-y divide-socal-line">
          {posts.map((post) => {
            const state = post.status !== 'active' ? 'Hidden' : isPast(post.date) ? 'Date passed' : 'Live';
            return (
              <li key={post.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
                  <DateTile date={post.date} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-3">
                      <PostType type={post.type} />
                      <span className="font-semibold text-socal-slate">{state}</span>
                    </p>
                    <h2 className="mt-2 text-subheading [overflow-wrap:anywhere]">
                      <Link href={`/posts/${post.id}`} className="hover:text-socal-blue">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-socal-slate">{post.region}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link href={`/posts/${post.id}/edit`} className="btn-outline" aria-label={`Edit ${post.title}`}>
                    Edit
                  </Link>
                  <DeletePostButton id={post.id} title={post.title} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </>
  );
}
