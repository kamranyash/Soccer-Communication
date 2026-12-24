import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { PlayerCard, PLAYER_GRID } from '@/components/cards';
import { listMetadata, readFilters, type SearchParams } from '@/lib/list-params';
import { AGE_GROUPS, LEVELS, POSITION_NAMES, REGION_NAMES } from '@/lib/options';
import { listPlayers } from '@/lib/queries';
import { getSession, isMember } from '@/lib/session';

type Props = { searchParams: SearchParams };
const read = (params: SearchParams) =>
  readFilters(params, ['search', 'position', 'ageGroup', 'level', 'region', 'sort']);

export const generateMetadata = ({ searchParams }: Props): Metadata =>
  listMetadata('/players', read(searchParams), {
    title: 'SoCal Club Soccer Players by Position and Age',
    description:
      'Search Southern California club soccer players by position, age group, level and region. Coaches can view highlight video and message players for tryouts and guest spots.',
  });

export default async function PlayersPage({ searchParams }: Props) {
  const { filters, page } = read(searchParams);
  const session = await getSession();
  const member = isMember(session);
  const { items, total } = await listPlayers({ ...filters, page }, member);
  const position = POSITION_NAMES.includes(filters.position ?? '') ? filters.position!.toLowerCase() : null;

  return (
    <>
      <PageHeader title="Club soccer players in Southern California">
        <p>Filter by position to find a guest player for the weekend or someone to invite to tryouts.</p>
      </PageHeader>
      <FilterBar
        path="/players"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: member ? 'Name or team' : 'First name' },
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
                highlights and message players.
              </p>
            )}
            {session && !member && (
              <div className="mt-6">
                <VerifyNotice>Verify your email to open player profiles and send messages.</VerifyNotice>
              </div>
            )}
            <ResultCount total={total} one="player" many="players" />
            <ul className={PLAYER_GRID}>
              {items.map((player) => (
                <li key={player.userId}>
                  <PlayerCard player={player} linked={member} />
                </li>
              ))}
            </ul>
            <Pagination path="/players" filters={filters} page={page} total={total} />
          </>
        ) : (
          <EmptyState
            title={position ? `No ${position} listed yet` : 'No players match'}
            action={
              <>
                <Link href="/posts/create" className="btn-primary">Post the open spot</Link>
                {Object.keys(filters).length > 0 && (
                  <Link href="/players" className="btn-outline">Show every player</Link>
                )}
              </>
            }
          >
            Post the spot you need to fill and let players come to you. If you play, a profile puts you at the top of
            this list.
          </EmptyState>
        )}
      </div>
    </>
  );
}
