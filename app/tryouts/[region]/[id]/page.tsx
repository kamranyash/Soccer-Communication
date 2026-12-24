import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Banner from '@/components/Banner';
import Crest from '@/components/Crest';
import JsonLd from '@/components/JsonLd';
import Notice from '@/components/Notice';
import ShareButton from '@/components/ShareButton';
import { dateNote, DateTile, PostType, SpotCard } from '@/components/cards';
import { Breadcrumbs } from '@/components/list-parts';
import { formatDay, formatFullDay, formatTime, joinParts, sceneUrl } from '@/lib/format';
import {
  agesLabel,
  getListing,
  listingPath,
  listingTitle,
  nextSession,
  sessionDate,
  sourceName,
  upcomingSessions,
  type Listing,
  type Session,
} from '@/lib/listings';
import { openGraph } from '@/lib/metadata';
import { regionByName } from '@/lib/options';
import { listSpots } from '@/lib/queries';
import { breadcrumbs, listingEvents } from '@/lib/structured-data';

type Props = { params: { region: string; id: string } };

function load(params: Props['params']) {
  const listing = getListing(params.id);
  const region = regionByName(listing?.region);
  if (!listing || region?.slug !== params.region) notFound();
  return { listing, region };
}

const WHEN = { on: '', from: 'Starting ', week: 'Week of ' };
const timeOf = (s: Session) =>
  s.start && joinParts(formatTime(sessionDate(s)), s.end && formatTime(sessionDate({ ...s, start: s.end }))).join(' to ');

const summary = (l: Listing) => {
  const next = nextSession(l);
  return joinParts(`${WHEN[l.starts]}${formatDay(sessionDate(next))}`, timeOf(next), next.place ?? l.region).join(', ');
};

export function generateMetadata({ params }: Props): Metadata {
  const { listing } = load(params);
  const gender = listing.gender === 'Boys and girls' ? null : listing.gender;
  const title = `${joinParts(listing.club, agesLabel(listing.ages), gender).join(' ')} Tryouts, ${listing.region}`;
  const description = joinParts(
    `${listing.club} ${listingTitle(listing)}: ${summary(listing)}.`,
    listing.note,
    'Dates, field and a link to the club’s page.'
  ).join(' ');
  const { images: _default, ...og } = openGraph({ title, description, url: listingPath(listing) });
  return {
    title,
    description,
    alternates: { canonical: listingPath(listing) },
    openGraph: og,
    ...(!upcomingSessions(listing).length && { robots: { index: false, follow: true } }),
  };
}

export default async function ListingPage({ params }: Props) {
  const { listing, region } = load(params);
  const sessions = upcomingSessions(listing);
  const next = nextSession(listing);
  const site = sourceName(listing);
  const nearby = (await listSpots({ region: region.name })).items.filter((s) => s.id !== listing.id).slice(0, 3);
  const crumbs = [
    { name: 'Tryouts', href: '/posts' },
    { name: region.name, href: `/tryouts/${region.slug}` },
  ];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([
              ...crumbs.map((c) => ({ name: c.name, path: c.href })),
              { name: `${listing.club} ${listingTitle(listing)}`, path: listingPath(listing) },
            ]),
            ...listingEvents(listing, sessions),
          ],
        }}
      />
      <Banner scene={sceneUrl(region.slug, sessionDate(next))} />
      <div className="page relative -mt-24 grid gap-6 pb-6 sm:-mt-28 lg:grid-cols-[1fr_21rem]">
        <article className="min-w-0 rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <Breadcrumbs items={crumbs} />
          {!sessions.length && (
            <div className="mt-6">
              <Notice>
                These dates have passed. <Link href="/posts" className="link">See what&apos;s coming up</Link>
              </Notice>
            </div>
          )}
          <div className="mt-6 flex items-start gap-5 sm:gap-7">
            <DateTile date={sessionDate(next)} note={dateNote(listing)} className="sm:origin-top-left sm:scale-110" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <PostType type="TRYOUT" />
                {listing.levels.map((level) => (
                  <span key={level} className="chip bg-socal-night text-white">{level}</span>
                ))}
              </div>
              <h1 className="mt-3 text-title [overflow-wrap:anywhere]">
                {listing.club} {listingTitle(listing)}
              </h1>
            </div>
          </div>

          <h2 className="mt-9 text-heading">{sessions.length > 1 ? 'Dates' : 'Date'}</h2>
          <ul className="mt-4 divide-y divide-socal-line rounded-xl bg-socal-mist px-5">
            {(sessions.length ? sessions : listing.sessions).map((s) => (
              <li key={`${s.date}${s.start}`} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-2">
                <p className="text-lg font-semibold leading-snug">
                  {WHEN[listing.starts]}
                  <time dateTime={s.start ? sessionDate(s).toISOString() : s.date}>{formatFullDay(sessionDate(s))}</time>
                  <span className="block text-base font-normal text-socal-slate">{timeOf(s) ?? 'Time not posted yet'}</span>
                </p>
                <p className="[overflow-wrap:anywhere]">
                  {s.place ?? 'Field not posted yet'}
                  {s.place && (
                    <a
                      className="link ml-2 whitespace-nowrap"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.place}, CA`)}`}
                    >
                      Map
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>

          {listing.note && <p className="mt-7 max-w-[65ch] text-lg">{listing.note}</p>}
        </article>

        <aside className="self-start rounded-2xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-4">
            <Crest name={listing.club} region={listing.region} className="h-16 w-16 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-sans text-lg font-semibold leading-snug">{listing.club}</h2>
              <p className="text-socal-slate">{listing.region}</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <a href={listing.url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
              Sign up on the club&apos;s site
            </a>
            <ShareButton title={`${listing.club} ${listingTitle(listing)}`} />
          </div>
          <p className="mt-5 text-[0.9375rem] leading-snug text-socal-slate">
            We found this on {site} and last checked it {formatDay(`${listing.checkedOn}T20:00:00Z`)}. We don&apos;t run
            the tryout and dates can change, so look at the club&apos;s page before you go.
          </p>
          <p className="mt-3 text-[0.9375rem] leading-snug text-socal-slate">
            Coach here? <Link href="/auth/signup?role=coach" className="link">Post it yourself</Link> so players can
            message you, or <Link href="/contact" className="link">tell us what to fix</Link>.
          </p>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="page pt-10">
          <h2 className="text-heading">More in {region.inName}</h2>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((spot) => (
              <li key={spot.id}>
                <SpotCard spot={spot} as="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
