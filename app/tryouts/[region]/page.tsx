import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import PageHeader from '@/components/PageHeader';
import TopicPage, { topicMetadata } from '@/components/TopicPage';
import { EmptyState } from '@/components/list-parts';
import SpotList from '@/components/SpotList';
import { CoachCard } from '@/components/cards';
import FirstDates from '@/components/FirstDates';
import { clubHref, clubRegions, clubsWithTryouts } from '@/lib/club-pages';
import { WAITING_ON } from '@/lib/clubs';
import { findListings, firstDate } from '@/lib/listings';
import { openGraph, pageTitle } from '@/lib/metadata';
import { REGIONS, TRYOUT_AGES, regionBySlug, type Region } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { listCoaches, listSpots } from '@/lib/queries';
import { currentSeason, seasonName } from '@/lib/seasons';
import { breadcrumbs } from '@/lib/structured-data';
import { TOPICS, topicBySlug } from '@/lib/topics';

export const revalidate = 300;
export const generateStaticParams = () => [...REGIONS, ...TOPICS].map(({ slug }) => ({ region: slug }));

/** A region, or a topic such as u13, girls or ecnl. */
type Props = { params: Promise<{ region: string }> };

const load = cache(async (region: string) => {
  const [posts, coaches] = await Promise.all([listSpots({ region }, 100), listCoaches({ region })]);
  return { posts, coaches };
});

function find(slug: string): Region {
  return regionBySlug(slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region: slug } = await params;
  const topic = topicBySlug(slug);
  if (topic) return topicMetadata(topic);
  const region = find(slug);
  const { posts, coaches } = await load(region.name);
  const title = `Club Soccer Tryouts in ${region.searchName}, ${seasonName(currentSeason() + 1)}`;
  const [a, b, c] = region.cities;
  const description = `Club soccer tryouts in ${region.inName} with dates, ages and fields by club, plus guest player spots. Covers ${a}, ${b} and ${c}.`;
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: `/tryouts/${region.slug}` },
    openGraph: openGraph({ title, description, url: `/tryouts/${region.slug}` }),
    // An empty region is no use to a searcher. It becomes indexable by itself
    // as soon as a coach or post is listed there.
    ...(posts.total + coaches.total === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function RegionPage({ params }: Props) {
  const { region: slug } = await params;
  const topic = topicBySlug(slug);
  if (topic) {
    return (
      <>
        <KeepFresh madeAt={Date.now()} />
        <TopicPage topic={topic} />
      </>
    );
  }
  const region = find(slug);
  const { posts, coaches } = await load(region.name);
  const filterQuery = new URLSearchParams({ region: region.name });
  const listings = findListings({ region: region.name });
  const byAge = TRYOUT_AGES.flatMap((age) => {
    const first = firstDate(listings.filter((l) => l.ages.includes(age)));
    return first ? [{ ...first, label: age, href: `/posts?${new URLSearchParams({ ageGroup: age, region: region.name })}` }] : [];
  });
  const clubs = clubsWithTryouts().filter((c) => clubRegions(c).includes(region));
  const waiting = WAITING_ON.filter((club) => club.region === region.name && !listings.some((l) => l.club === club.name));

  return (
    <>
      <KeepFresh madeAt={Date.now()} />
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
          <FirstDates title="First tryout for each age" items={byAge} />

          <section>
            <h2 className={byAge.length ? 'text-heading' : 'sr-only'}>Coming up</h2>
            {posts.total > 0 ? (
              <>
                <SpotList items={posts.items} className={byAge.length ? 'mt-4' : ''} />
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

          {waiting.length > 0 && (
            <section>
              <h2 className="text-heading">Still waiting on dates</h2>
              <p className="mt-3 max-w-[60ch] text-socal-slate">
                These clubs haven’t posted any more tryout days yet. We look at their sites every day and add dates as they go up.
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-5">
                {waiting.map((club) => (
                  <li key={club.name}>
                    <a href={club.url} target="_blank" rel="noopener" className="link inline-block py-1">
                      {club.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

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
          {clubs.length > 0 && (
            <section>
              <h2 className="font-sans text-lg font-semibold">Clubs with tryouts</h2>
              <ul className="mt-2">
                {clubs.map((c) => (
                  <li key={c.slug}>
                    <Link href={clubHref(c)} className="link inline-block py-0.5">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="font-sans text-lg font-semibold">Tournaments</h2>
            <Link href={`/tournaments/in/${region.slug}`} className="link mt-2 inline-block py-0.5">
              Tournaments in {region.inName}
            </Link>
          </section>
          <section>
            <h2 className="font-sans text-lg font-semibold">Other regions</h2>
            <ul className="mt-2 space-y-1.5">
              {REGIONS.filter((r) => r.slug !== region.slug).map((r) => (
                <li key={r.slug}>
                  <Link href={`/tryouts/${r.slug}`} className="link inline-block py-0.5">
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
