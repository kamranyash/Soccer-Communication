import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import TopicPage, { topicMetadata } from '@/components/TopicPage';
import { EmptyState } from '@/components/list-parts';
import { CoachCard, POST_LIST, SpotCard } from '@/components/cards';
import { openGraph } from '@/lib/metadata';
import { REGIONS, regionBySlug, type Region } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { listCoaches, listSpots } from '@/lib/queries';
import { breadcrumbs } from '@/lib/structured-data';
import { topicBySlug } from '@/lib/topics';

/** A region, or a topic such as u13, girls or ecnl. */
type Props = { params: { region: string } };

const load = cache(async (region: string) => {
  const [posts, coaches] = await Promise.all([listSpots({ region }), listCoaches({ region })]);
  return { posts, coaches };
});

function find(params: Props['params']): Region {
  return regionBySlug(params.region) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = topicBySlug(params.region);
  if (topic) return topicMetadata(topic);
  const region = find(params);
  const { posts, coaches } = await load(region.name);
  const title = `Club Soccer Tryouts in ${region.searchName}`;
  const description = `Club soccer tryouts, guest player spots and coaches in ${region.inName}, including ${region.cities
    .slice(0, 4)
    .join(', ')}. Free to join and message.`;
  return {
    title,
    description,
    alternates: { canonical: `/tryouts/${region.slug}` },
    openGraph: openGraph({ title, description, url: `/tryouts/${region.slug}` }),
    // An empty region is no use to a searcher. It becomes indexable by itself
    // as soon as a coach or post is listed there.
    ...(posts.total + coaches.total === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function RegionPage({ params }: Props) {
  const topic = topicBySlug(params.region);
  if (topic) return <TopicPage topic={topic} />;
  const region = find(params);
  const { posts, coaches } = await load(region.name);
  const filterQuery = new URLSearchParams({ region: region.name });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...breadcrumbs([
            { name: 'Tryouts', path: '/posts' },
            { name: region.name, path: `/tryouts/${region.slug}` },
          ]),
        }}
      />
      <PageHeader title={`Club soccer tryouts in ${region.inName}`} photo={regionPhoto(region.slug) ?? 'corner'} flat>
        <p>{region.intro}</p>
      </PageHeader>

      <div className="page grid gap-x-12 gap-y-12 pt-8 sm:pt-12 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-14">
          <section>
            <h2 className="sr-only">Open spots</h2>
            {posts.total > 0 ? (
              <>
                <ul className={POST_LIST}>
                  {posts.items.map((spot) => (
                    <li key={spot.id}>
                      <SpotCard spot={spot} as="h3" />
                    </li>
                  ))}
                </ul>
                {posts.total > posts.items.length && (
                  <Link href={`/posts?${filterQuery}`} className="link mt-5 inline-block">
                    See all {posts.total}
                  </Link>
                )}
              </>
            ) : (
              <EmptyState
                title="Nothing posted here yet"
                action={
                  <>
                    <Link href="/posts/create" className="btn-primary">Post an open spot</Link>
                    <Link href="/posts" className="btn-outline">See all of SoCal</Link>
                  </>
                }
              >
                Tryouts and guest spots in {region.inName} show up here as coaches post them and as clubs put dates on their websites.
              </EmptyState>
            )}
          </section>

          {coaches.total > 0 && (
            <section>
              <h2 className="text-heading">Coaches in {region.inName}</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {coaches.items.map((coach) => (
                  <li key={coach.userId}>
                    <CoachCard coach={coach} as="h3" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="panel space-y-8 self-start !p-6">
          <section>
            <h2 className="font-sans text-lg font-semibold">Cities covered</h2>
            <p className="mt-2 text-socal-slate">{region.cities.join(', ')} and nearby.</p>
          </section>
          <section>
            <h2 className="font-sans text-lg font-semibold">Other regions</h2>
            <ul className="mt-2 space-y-1.5">
              {REGIONS.filter((r) => r.slug !== region.slug).map((r) => (
                <li key={r.slug}>
                  <Link href={`/tryouts/${r.slug}`} className="link">
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
