import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import PageHeader from '@/components/PageHeader';
import SpotList from '@/components/SpotList';
import { Breadcrumbs } from '@/components/list-parts';
import {
  CLUB_SLUGS,
  clubAges,
  clubBySlug,
  clubHref,
  clubRegions,
  clubWho,
  clubYear,
  clubsWithTryouts,
  firstLine,
  hasOwnPage,
} from '@/lib/club-pages';
import { excerpt, formatDay } from '@/lib/format';
import { WHEN, listingPath, nextSession, sessionDate, sourceName } from '@/lib/listings';
import { fitTitle, openGraph, pageTitle } from '@/lib/metadata';
import { regionPhoto } from '@/lib/photos';
import { birthRange, currentSeason, seasonName } from '@/lib/seasons';
import { breadcrumbs } from '@/lib/structured-data';

export const revalidate = 300;
export const generateStaticParams = () => CLUB_SLUGS.map((slug) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => clubBySlug(slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const club = find((await params).slug);
  const name = `${club.name} Tryouts ${clubYear(club)}`;
  const title = fitTitle(`${name}: Dates by Age Group`, `${name}: Dates by Age`, `${name}: Dates`, name);
  const where = clubRegions(club).map((r) => r.name).join(', ');
  const description = excerpt(
    `${club.name} tryout dates, times and fields for ${clubWho(club)} (${where}). ${firstLine(club)} Checked against the club’s own site.`
  );
  const url = `/clubs/${club.slug}`;
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: openGraph({ title, description, url }),
    // One tryout already has a page of its own that says the same thing.
    ...(!hasOwnPage(club) && { robots: { index: false, follow: true } }),
  };
}

export default async function ClubPage({ params }: Props) {
  const club = find((await params).slug);
  const regions = clubRegions(club);
  const season = currentSeason(sessionDate(nextSession(club.listings[0]))) + 1;
  const levels = [...new Set(club.listings.flatMap((l) => l.levels))];
  const sites = [...new Map(club.listings.map((l) => [l.url, l])).values()];
  const others = clubsWithTryouts().filter((c) => c.slug !== club.slug && clubRegions(c).some((r) => regions.includes(r)));

  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          ...breadcrumbs([
            { name: 'Clubs', path: '/clubs' },
            { name: club.name, path: `/clubs/${club.slug}` },
          ]),
        }}
      />
      <PageHeader title={`${club.name} tryouts ${clubYear(club)}`} photo={regionPhoto(regions[0].slug) ?? 'corner'} flat>
        <p>
          {club.listings.length} tryouts listed for {clubWho(club)}, in {regions.map((r) => r.inName).join(' and ')}. {firstLine(club)}
        </p>
      </PageHeader>

      <div className="page grid gap-x-12 gap-y-12 pt-8 sm:pt-12 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="text-heading">Coming up</h2>
            <SpotList items={club.listings.map((l) => ({ kind: 'listing', ...l }))} className="mt-4" />
          </section>
          <section className="guide">
            <h2 className="!mt-0">First tryout for each age group</h2>
            <p>
              Go by the group for next season, {seasonName(season)}.{' '}
              <Link href="/guides/youth-soccer-age-groups">Look up a birth date</Link>.
            </p>
            <table className="dates">
              <thead>
                <tr>
                  <th>Age</th>
                  <th>Born</th>
                  <th>First tryout</th>
                </tr>
              </thead>
              <tbody>
                {clubAges(club).map((age) => {
                  const first = club.listings.find((l) => l.ages.includes(age))!;
                  return (
                    <tr key={age}>
                      <th scope="row">
                        <Link href={`/tryouts/${age.toLowerCase()}`}>{age}</Link>
                      </th>
                      <td>{birthRange(age, season)}</td>
                      <td>
                        <Link href={listingPath(first)} className="link">
                          {WHEN[first.starts]}
                          {formatDay(sessionDate(nextSession(first)))}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>

        <aside className="panel space-y-8 self-start !p-6">
          <section>
            <h2 className="font-sans text-lg font-semibold">Sign up</h2>
            <p className="mt-2 text-socal-slate">
              We don’t run these tryouts and dates can change, so check the club’s page before you go.
            </p>
            <ul className="mt-2">
              {sites.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="link inline-block py-0.5 [overflow-wrap:anywhere]">
                    {sourceName(l)}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          {levels.length > 0 && (
            <section>
              <h2 className="font-sans text-lg font-semibold">Leagues named for these teams</h2>
              <p className="mt-2 text-socal-slate">{levels.join(', ')}</p>
            </section>
          )}
          {others.length > 0 && (
            <section>
              <h2 className="font-sans text-lg font-semibold">Other clubs nearby</h2>
              <ul className="mt-2">
                {others.slice(0, 8).map((c) => (
                  <li key={c.slug}>
                    <Link href={clubHref(c)} className="link inline-block py-0.5">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/clubs" className="link mt-3 inline-block">
                See every club
              </Link>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
