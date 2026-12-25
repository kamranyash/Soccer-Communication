import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Banner from '@/components/Banner';
import Crest from '@/components/Crest';
import Disc from '@/components/Disc';
import JsonLd from '@/components/JsonLd';
import ForChild from '@/components/ForChild';
import MessageButton from '@/components/MessageButton';
import Notice from '@/components/Notice';
import ShareButton from '@/components/ShareButton';
import { Breadcrumbs } from '@/components/list-parts';
import { DateTile, PostType } from '@/components/cards';
import { excerpt, formatDay, formatDayTime, fullName, isPast, joinParts } from '@/lib/format';
import { fitTitle, openGraph, pageTitle } from '@/lib/metadata';
import { postTypeLabel, regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { latestRecord } from '@/lib/record';
import { getPost } from '@/lib/queries';
import { getSession } from '@/lib/session';
import { breadcrumbs, tryoutEvent } from '@/lib/structured-data';

type Props = { params: Promise<{ postId: string }> };

async function load(postId: string) {
  const session = await getSession();
  const post = await getPost(postId, session?.user?.id);
  if (!post) notFound();
  return { post, user: session?.user, isOwner: session?.user?.id === post.coachUserId };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await load((await params).postId);
  const where = post.region ?? 'Southern California';
  const title = fitTitle(
    joinParts(post.title, post.coach.club, where).join(', '),
    joinParts(post.title, post.coach.club).join(', '),
    `${post.title}, ${where}`,
    post.title
  );
  const lead = joinParts(postTypeLabel(post.type), post.date && formatDay(post.date), post.location).join(', ');
  const description = excerpt(`${lead}. ${post.description}`);
  // Drop the default image so opengraph-image.tsx in this folder is used.
  const { images: _default, ...og } = openGraph({ title, description, url: `/posts/${post.id}` });
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: `/posts/${post.id}` },
    openGraph: og,
    ...((post.status !== 'active' || isPast(post.date)) && { robots: { index: false, follow: true } }),
  };
}

export default async function PostPage({ params }: Props) {
  const { post, user, isOwner } = await load((await params).postId);
  const region = regionByName(post.region);
  const past = isPast(post.date);
  const crumbs = [
    { name: 'Tryouts', href: '/posts' },
    ...(region ? [{ name: region.name, href: `/tryouts/${region.slug}` }] : []),
  ];

  const record = latestRecord(post.coach.record);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([
              ...crumbs.map((c) => ({ name: c.name, path: c.href })),
              { name: post.title, path: `/posts/${post.id}` },
            ]),
            ...(post.type === 'TRYOUT' && post.date && post.location && !past
              ? [tryoutEvent({ ...post, date: post.date, location: post.location, club: post.coach.club })]
              : []),
          ],
        }}
      />
      <Banner photo={regionPhoto(region?.slug) ?? 'corner'} />
      <div className="page relative -mt-24 grid gap-6 pb-12 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <article className="min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={crumbs} />
          <div className="mt-6" />
          {post.status !== 'active' && (
            <div className="mb-6">
              <Notice>Only you can see this post. Set it to active to publish it.</Notice>
            </div>
          )}
          {past && (
            <div className="mb-6">
              <Notice>
                This date has passed. <Link href="/posts" className="link">See what&apos;s coming up</Link>
              </Notice>
            </div>
          )}
          <div className="flex items-start gap-5 sm:gap-7">
            <DateTile date={post.date} className="sm:scale-110 sm:origin-top-left" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <PostType type={post.type} />
                {post.coach.level && <span className="chip bg-socal-night text-white">{post.coach.level}</span>}
              </div>
              <h1 className="mt-3 text-title [overflow-wrap:anywhere]">{post.title}</h1>
            </div>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-socal-mist p-4">
              <dt className="text-socal-slate">When</dt>
              <dd className="mt-0.5 text-lg font-semibold leading-snug">
                {post.date ? <time dateTime={post.date.toISOString()}>{formatDayTime(post.date)}</time> : 'Ask the coach'}
              </dd>
            </div>
            <div className="rounded-xl bg-socal-mist p-4">
              <dt className="text-socal-slate">Where</dt>
              <dd className="mt-0.5 text-lg font-semibold leading-snug [overflow-wrap:anywhere]">
                {joinParts(post.location, post.region).join(', ') || 'Ask the coach'}
                {post.location && (
                  <a
                    className="link ml-2 whitespace-nowrap text-base"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${post.location}, CA`
                    )}`}
                  >
                    Map
                  </a>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-8 max-w-[65ch] whitespace-pre-line text-lg [overflow-wrap:anywhere]">{post.description}</div>

          {post.needs && (
            <section className="mt-10 max-w-[65ch]">
              <h2 className="text-heading">What the coach needs</h2>
              <p className="mt-3 whitespace-pre-line text-lg [overflow-wrap:anywhere]">{post.needs}</p>
            </section>
          )}
        </article>

        <aside className="self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          <h2 className="sr-only">Coach</h2>
          <Link href={`/coaches/${post.coachUserId}`} className="group flex items-center gap-4">
            {post.coach.photoUrl ? (
              <Disc photoUrl={post.coach.photoUrl} />
            ) : (
              <Crest name={post.coach.club || fullName(post.coach, 'Coach')} region={post.region} className="h-16 w-16 shrink-0" />
            )}
            <span className="min-w-0">
              <span className="block text-lg font-semibold leading-snug group-hover:text-socal-blue">
                {fullName(post.coach, 'Coach')}
              </span>
              <span className="block text-socal-slate">
                {joinParts(post.coach.club, post.coach.teamName, post.coach.level).join(', ')}
              </span>
              {record && <span className="block font-semibold">{record}</span>}
            </span>
          </Link>
          <div className="mt-5 space-y-3">
            {isOwner ? (
              <Link href={`/posts/${post.id}/edit`} className="btn-primary w-full">
                Edit post
              </Link>
            ) : (
              <>
                <ForChild kids={user?.children} current={user?.id} />
                <MessageButton userId={post.coachUserId} label="Message the coach" />
              </>
            )}
            <ShareButton title={post.title} />
          </div>
        </aside>
      </div>
    </>
  );
}
