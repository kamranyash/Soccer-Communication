import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { PlayerCard, PLAYER_GRID } from '@/components/cards';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { AGE_GROUPS, LEVELS, POSITION_NAMES, REGION_NAMES } from '@/lib/options';
import { listPlayers } from '@/lib/queries';
import { isMember, seesPlayers } from '@/lib/session';


export const playersMetadata = (at: ReturnType<typeof readFilters>, empty = false): Metadata =>
  listMetadata(
    '/players',
    at,
    {
      title: 'SoCal Club Soccer Players by Position and Age',
      description:
        'Search Southern California club soccer players by position, age group, level and region, then message them about tryouts and guest spots.',
    },
    empty
  );

export default async function PlayersList({ filters, page, session }: ListProps) {
  const member = isMember(session);
  const sees = seesPlayers(session);
  const filtered = Object.keys(filters).length > 0;
  const { items, total } = await listPlayers({ ...filters, page }, sees);
  const position = POSITION_NAMES.includes(filters.position ?? '') ? filters.position!.toLowerCase() : null;

  return (
    <>
      <PageHeader title="Club soccer players in Southern California" photo="cleats">
        <p>Filter by position to find a guest player for the weekend or someone to invite to tryouts.</p>
      </PageHeader>
      <FilterBar
        path="/players"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: sees ? 'Name or team' : 'First name' },
          { name: 'position', label: 'Position', options: POSITION_NAMES, any: 'Any position' },
          { name: 'ageGroup', label: 'Age group', options: AGE_GROUPS, any: 'Any age' },
          { name: 'level', label: 'Level', options: LEVELS, any: 'Any level' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
        ]}
      />
      <div className="page pb-16">
        {total > 0 ? (
          <>
            {!session && (
              <p className="card mt-6 px-5 py-4">
                <Link href="/auth/signin?next=/players" className="link">Sign in</Link> to open profiles, watch
                game footage and message players.
              </p>
            )}
            {session && !member && (
              <div className="mt-6">
                <VerifyNotice>Verify your email to open player profiles and send messages.</VerifyNotice>
              </div>
            )}
            {member && !sees && (
              <div className="mt-6">
                <WaitingNotice />
              </div>
            )}
            <ResultCount total={total} one="player" many="players" />
            <ul className={PLAYER_GRID}>
              {items.map((player) => (
                <li key={player.userId}>
                  <PlayerCard player={player} linked={sees} />
                </li>
              ))}
            </ul>
            <Pagination path="/players" filters={filters} page={page} total={total} />
          </>
        ) : (
          <EmptyState
            title={position ? `No ${position} listed yet` : filtered ? 'No players match' : 'Be the first player here'}
            action={
              <>
                {!filtered && !session && (
                  <Link href="/auth/signup" className="btn-primary">Create your profile</Link>
                )}
                <Link href="/posts/create" className={filtered || session ? 'btn-primary' : 'btn-outline'}>
                  Post an open spot
                </Link>
                {filtered && <Link href="/players" className="btn-outline">Show every player</Link>}
              </>
            }
          >
            If you play, a free profile puts you at the top of this list. Coaches can post the spot they need to fill
            and let players come to them.
          </EmptyState>
        )}
      </div>
    </>
  );
}
