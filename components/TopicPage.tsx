import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { fitTitle, openGraph, pageTitle } from '@/lib/metadata';
import { currentSeason, seasonName } from '@/lib/seasons';
import { findListings, firstDate } from '@/lib/listings';
import { REGIONS } from '@/lib/options';
import { listSpots } from '@/lib/queries';
import { breadcrumbs } from '@/lib/structured-data';
import { topicBySlug, type Topic } from '@/lib/topics';
import JsonLd from './JsonLd';
import PageHeader from './PageHeader';
import TryoutLinks from './TryoutLinks';
import FirstDates from './FirstDates';
import SpotList from './SpotList';
import { EmptyState } from './list-parts';

const load = cache((slug: string) => listSpots(topicBySlug(slug)!.filters, 100));

export async function topicMetadata({ slug, title, description }: Topic): Promise<Metadata> {
  const { total } = await load(slug);
  const url = `/tryouts/${slug}`;
  return {
    title: pageTitle(fitTitle(`${title}, ${seasonName(currentSeason() + 1)}`, title)),
    description,
    alternates: { canonical: url },
    openGraph: openGraph({ title, description, url }),
    // Same rule as an empty region: it comes back by itself once there is something to show.
    ...(total === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function TopicPage({ topic }: { topic: Topic }) {
  const { items, total } = await load(topic.slug);
  const listings = findListings(topic.filters);
  const { ageGroup, level, gender } = topic.filters;
  const byRegion = REGIONS.flatMap((region) => {
    const first = firstDate(listings.filter((l) => l.region === region.name));
    const query = new URLSearchParams({ ...(ageGroup && { ageGroup }), ...(level && { level }), region: region.name });
    // The tryout list has no filter for boys or girls, so those go to the region's own page.
    const href = gender ? `/tryouts/${region.slug}` : `/posts?${query}`;
    return first ? [{ ...first, label: region.name, href }] : [];
  });
  const guide = topic.group === 'league' ? 'southern-california-soccer-leagues' : 'youth-soccer-age-groups';

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...breadcrumbs([
            { name: 'Tryouts', path: '/posts' },
            { name: topic.label, path: `/tryouts/${topic.slug}` },
          ]),
        }}
      />
      <PageHeader title={topic.title} photo={topic.group === 'league' ? 'lineup' : 'field'} flat>
        <p>{topic.intro}</p>
      </PageHeader>
      <div className="page space-y-12 pt-8 sm:pt-12">
        {topic.facts.length > 0 && (
          <div>
            <dl className="panel grid grid-cols-2 gap-x-5 gap-y-4 !p-5 lg:grid-cols-4 lg:gap-x-8">
              {topic.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-socal-slate">{fact.label}</dt>
                  <dd className="font-bold leading-snug">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-socal-slate">
              <Link href={`/guides/${guide}`} className="link">
                {topic.group === 'league' ? 'Compare the leagues' : 'See every age group'}
              </Link>
              {topic.source && (
                <>
                  {' '}
                  or read{' '}
                  <a href={topic.source.url} className="link">
                    {topic.source.name}
                  </a>
                </>
              )}
            </p>
          </div>
        )}
        <FirstDates title="First tryout in each region" items={byRegion} wide />
        <section>
          <h2 className="text-heading">{total > 0 ? 'Coming up' : 'No dates yet'}</h2>
          {total > 0 ? (
            <SpotList items={items} className="mt-4" />
          ) : (
            <EmptyState
              title={`No ${topic.label} tryouts found yet`}
              action={<Link href="/posts" className="btn-outline">See all tryouts</Link>}
            >
              We check club websites every day and add dates as clubs post them.
            </EmptyState>
          )}
        </section>
        <TryoutLinks current={topic.slug} />
      </div>
    </>
  );
}
