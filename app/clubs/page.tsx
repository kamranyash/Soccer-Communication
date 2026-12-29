import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import KeepFresh from '@/components/KeepFresh';
import PageHeader from '@/components/PageHeader';
import TryoutLinks from '@/components/TryoutLinks';
import { clubHref, clubRegions, clubWho, clubsWithTryouts, firstDay } from '@/lib/club-pages';
import { WAITING_ON } from '@/lib/clubs';
import { openGraph, pageTitle } from '@/lib/metadata';
import { REGIONS } from '@/lib/options';
import { breadcrumbs } from '@/lib/structured-data';

export const revalidate = 300;

const title = 'Youth Soccer Clubs in Southern California, by Region';
const description =
  'Youth soccer clubs in Los Angeles, Orange County, the Inland Empire, San Diego and Ventura, with the ages each one is holding tryouts for and the first date.';

export const metadata: Metadata = {
  title: pageTitle(title),
  description,
  alternates: { canonical: '/clubs' },
  openGraph: openGraph({ title, description, url: '/clubs' }),
};

export default function ClubsPage() {
  const clubs = clubsWithTryouts();
  const names = new Set(clubs.map((c) => c.name));

  return (
    <>
      <KeepFresh madeAt={Date.now()} />
      <JsonLd data={{ '@context': 'https://schema.org', ...breadcrumbs([{ name: 'Clubs', path: '/clubs' }]) }} />
      <PageHeader title="Youth soccer clubs in Southern California" photo="drone" flat>
        <p>{clubs.length} clubs with tryouts coming up, each with its first date. We read each club’s own site every day for new dates.</p>
      </PageHeader>
      <div className="page space-y-12 pt-8 sm:pt-12">
        {REGIONS.map((region) => {
          const local = clubs.filter((c) => clubRegions(c).includes(region));
          const waiting = WAITING_ON.filter((c) => c.region === region.name && !names.has(c.name));
          if (local.length + waiting.length === 0) return null;
          return (
            <section key={region.slug}>
              <h2 className="text-heading">Soccer clubs in {region.inName}</h2>
              {local.length > 0 && (
                <ul className="mt-4 grid gap-x-10 border-t border-socal-line sm:grid-cols-2">
                  {local.map((club) => (
                    <li key={club.slug} className="border-b border-socal-line">
                      <Link href={clubHref(club)} className="group block py-3 leading-snug">
                        <span className="font-semibold group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4">{club.name}</span>
                        <span className="flex flex-wrap justify-between gap-x-4 text-socal-slate">
                          <span>{clubWho(club)}</span>
                          <span>{firstDay(club)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {waiting.length > 0 && (
                <p className="mt-4 max-w-[65ch] text-socal-slate">
                  No dates posted yet:{' '}
                  {waiting.map((club, i) => (
                    <span key={club.name}>
                      {i > 0 && ', '}
                      <a href={club.url} target="_blank" rel="noopener" className="link">
                        {club.name}
                      </a>
                    </span>
                  ))}
                  .
                </p>
              )}
              <Link href={`/tryouts/${region.slug}`} className="link mt-3 inline-block">
                Tryouts in {region.inName}
              </Link>
            </section>
          );
        })}
        <TryoutLinks />
      </div>
    </>
  );
}
