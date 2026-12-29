import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import { DateTile, POST_LIST, Row } from '@/components/cards';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { REGIONS, REGION_NAMES, TRYOUT_AGES } from '@/lib/options';
import { dayOf, daysLabel, whoFor } from '@/lib/tournament-dates';
import { listTournaments, type TournamentCard } from '@/lib/tournaments';

export const tournamentsMetadata = (at: ReturnType<typeof readFilters>): Metadata =>
  listMetadata(
    '/tournaments',
    at,
    {
      title: 'Youth Soccer Tournaments in Southern California 2027',
      description:
        'Youth soccer tournaments in Los Angeles, Orange County, the Inland Empire, San Diego and Ventura, with dates, ages, fields and who’s going.',
    }
  );

export function TournamentRow({ tournament: t, as }: { tournament: TournamentCard; as?: 'h2' | 'h3' }) {
  const chip = 'chip bg-socal-mist text-socal-ink';
  return (
    <Row
      href={`/tournaments/${t.id}`}
      as={as}
      lead={<DateTile date={dayOf(t.starts)} />}
      title={t.name}
      line={whoFor(t) || undefined}
      chips={
        (t.aysoOnly || t.teams > 0 || t.players > 0) && (
          <>
            {t.aysoOnly && <span className={chip}>AYSO teams only</span>}
            {t.teams > 0 && <span className={chip}>{t.teams} {t.teams === 1 ? 'team' : 'teams'} going</span>}
            {t.players > 0 && <span className="chip bg-socal-bib text-socal-ink">{t.players} can guest play</span>}
          </>
        )
      }
      time={daysLabel(t.starts, t.ends)}
      place={t.place ?? t.region}
      note={t.host ? `${t.coachId ? 'Posted by a coach at' : 'Hosted by'} ${t.host}` : undefined}
    />
  );
}

/** Each region's own page, as plain links. */
export function TournamentRegions({ current }: { current?: string }) {
  return (
    <nav aria-labelledby="by-region" className="mt-12 border-t border-socal-line pt-8">
      <h2 id="by-region" className="text-heading">Tournaments by region</h2>
      <ul className="mt-3 flex flex-wrap gap-x-5">
        {REGIONS.filter((r) => r.slug !== current).map((r) => (
          <li key={r.slug}>
            <Link href={`/tournaments/in/${r.slug}`} className="link inline-block py-1">
              {r.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default async function TournamentsList({ filters, page, session }: ListProps) {
  const { items, total } = await listTournaments({ ...filters, page });
  const filtered = Object.keys(filters).length > 0;
  const canPost = !session || session.user.role === 'COACH';

  return (
    <>
      <PageHeader
        title="Youth soccer tournaments in Southern California"
        photo="field"
        actions={
          canPost && (
            <Link href="/tournaments/create" className="btn-bib">
              Post a tournament
            </Link>
          )
        }
      >
        <p>Coaches, say your team is going and find guest players. Players, say you can guest and coaches will see you.</p>
      </PageHeader>
      <FilterBar
        path="/tournaments"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: 'Name, host or city' },
          { name: 'ageGroup', label: 'Age group', options: TRYOUT_AGES, any: 'Any age' },
          { name: 'gender', label: 'Team', options: ['Boys', 'Girls'], any: 'Boys and girls' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
        ]}
      />
      <div className="page pb-16">
        {total > 0 ? (
          <>
            <ResultCount total={total} one="tournament coming up" many="tournaments coming up" />
            <ul className={POST_LIST}>
              {items.map((t) => (
                <li key={t.id}>
                  <TournamentRow tournament={t} />
                </li>
              ))}
            </ul>
            <Pagination path="/tournaments" filters={filters} page={page} total={total} />
          </>
        ) : filtered ? (
          <EmptyState
            title="No tournaments match"
            action={<Link href="/tournaments" className="btn-outline">Show every tournament</Link>}
          >
            Try another region or age group. Most hosts post their dates a few months ahead.
          </EmptyState>
        ) : (
          <EmptyState
            title="No tournaments up right now"
            action={canPost ? <Link href="/tournaments/create" className="btn-primary">Post a tournament</Link> : undefined}
          >
            Coaches can post one their club is hosting, with the dates, ages and where to sign up.
          </EmptyState>
        )}
        <TournamentRegions />
      </div>
    </>
  );
}
