import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import PageHeader from '@/components/PageHeader';
import { POST_LIST } from '@/components/cards';
import { EmptyState } from '@/components/list-parts';
import { TournamentRegions, TournamentRow } from '@/components/lists/TournamentsList';
import { openGraph, pageTitle } from '@/lib/metadata';
import { REGIONS, regionBySlug } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { breadcrumbs } from '@/lib/structured-data';
import { today } from '@/lib/tournament-dates';
import { listTournamentsIn } from '@/lib/tournaments';

export const revalidate = 300;
export const generateStaticParams = () => REGIONS.map(({ slug }) => ({ region: slug }));

type Props = { params: Promise<{ region: string }> };

const load = cache(async (slug: string) => {
  const region = regionBySlug(slug) ?? notFound();
  const items = await listTournamentsIn(region.name);
  return { region, items, year: (items[0]?.starts ?? today()).slice(0, 4) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, items, year } = await load((await params).region);
  const title = `Youth Soccer Tournaments in ${region.searchName} ${year}`;
  const [a, b] = items;
  const description = `Youth soccer tournaments in ${region.inName}: dates, ages, fields and entry fees${
    b ? ` for ${a.name}, ${b.name} and more` : ''
  }.`;
  const url = `/tournaments/in/${region.slug}`;
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: openGraph({ title, description, url }),
    ...(items.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function RegionTournamentsPage({ params }: Props) {
  const { region, items, year } = await load((await params).region);
  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...breadcrumbs([
            { name: 'Tournaments', path: '/tournaments' },
            { name: region.name, path: `/tournaments/in/${region.slug}` },
          ]),
        }}
      />
      <PageHeader title={`Youth soccer tournaments in ${region.inName}, ${year}`} photo={regionPhoto(region.slug) ?? 'field'} flat>
        <p>
          Soonest first, with dates from each host’s own site. Coaches, open one to say your team is going. Players, say you can guest.
        </p>
      </PageHeader>
      <div className="page pb-16 pt-6">
        {items.length > 0 ? (
          <ul className={POST_LIST}>
            {items.map((t) => (
              <li key={t.id}>
                <TournamentRow tournament={t} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nothing posted here yet" action={<Link href="/tournaments" className="btn-outline">See every tournament</Link>}>
            Most hosts post their dates a few months ahead.
          </EmptyState>
        )}
        <p className="mt-8">
          Looking for a team? <Link href={`/tryouts/${region.slug}`} className="link">See club tryouts in {region.inName}</Link>
        </p>
        <TournamentRegions current={region.slug} />
      </div>
    </>
  );
}
