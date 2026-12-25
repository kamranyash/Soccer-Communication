import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { POST_LIST } from '@/components/cards';
import { GameRow, isOn } from '@/components/game-cards';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { listGames } from '@/lib/games';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { PICKUP_AGES, PICKUP_LEVELS, REGION_NAMES } from '@/lib/options';
import { isMember, seesPlayers } from '@/lib/session';


export const pickupMetadata = (at: ReturnType<typeof readFilters>, empty = false): Metadata =>
  listMetadata(
    '/pickup',
    at,
    {
      title: 'Pickup Soccer Games in Southern California',
      description:
        'Find a pickup soccer game in Los Angeles, Orange County, the Inland Empire, San Diego or Ventura, see what’s on today, or post your own for free.',
    },
    empty
  );

export default async function PickupList({ filters, page, session }: ListProps) {
  const member = isMember(session);
  // Kids play in these, so a coach who's waiting for approval gets no more than visitors do.
  const sees = seesPlayers(session);
  const { items, total } = await listGames({ ...filters, page }, sees ? session!.user : null);
  const filtered = Object.keys(filters).length > 0;
  const now = items.filter(isOn);
  const later = items.filter((game) => !isOn(game));

  return (
    <>
      <PageHeader
        title="Pickup games"
        photo="ball"
        actions={
          <Link href="/pickup/create" className="btn-bib">
            Post a game
          </Link>
        }
      >
        <p>See who’s playing now, or put up a game and find the players you’re missing.</p>
      </PageHeader>
      <FilterBar
        path="/pickup"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: sees ? 'City or field' : 'City' },
          { name: 'ageGroup', label: 'Ages', options: PICKUP_AGES.slice(1), any: 'Any age' },
          { name: 'level', label: 'Level', options: PICKUP_LEVELS.slice(1), any: 'Any level' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
        ]}
      />
      <div className="page pb-16">
        {total > 0 ? (
          <>
            {!session && (
              <p className="card mt-6 px-5 py-4">
                <Link href="/auth/signin?next=/pickup" className="link">Sign in</Link> to see which field and say
                you’re in.
              </p>
            )}
            {session && !member && (
              <div className="mt-6">
                <VerifyNotice>Verify your email to see which field and join games.</VerifyNotice>
              </div>
            )}
            {member && !sees && (
              <div className="mt-6">
                <WaitingNotice>That includes which field, and joining or posting pickup games.</WaitingNotice>
              </div>
            )}
            <ResultCount total={total} one="game" many="games" />
            {[now, later].map(
              (games, i) =>
                games.length > 0 && (
                  <ul key={i} className={`${POST_LIST} ${i === 1 && now.length > 0 ? 'mt-8' : ''}`}>
                    {games.map((game) => (
                      <li key={game.id}>
                        <GameRow game={game} viewerId={session?.user.id} />
                      </li>
                    ))}
                  </ul>
                )
            )}
            <Pagination path="/pickup" filters={filters} page={page} total={total} />
          </>
        ) : filtered ? (
          <EmptyState
            title="No games match"
            action={<Link href="/pickup" className="btn-outline">Show every game</Link>}
          >
            Try another region or any level. Or post one and let players come to you.
          </EmptyState>
        ) : (
          <EmptyState
            title="No games up right now"
            action={<Link href="/pickup/create" className="btn-primary">Post a game</Link>}
          >
            Got a ball and a field? Post where and when, and players nearby can say they’re in.
          </EmptyState>
        )}
      </div>
    </>
  );
}
