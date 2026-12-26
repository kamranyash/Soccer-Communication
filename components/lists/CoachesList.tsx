import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { CoachCard, COACH_GRID } from '@/components/cards';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { LEVELS, REGION_NAMES } from '@/lib/options';
import { listCoaches } from '@/lib/queries';


export const coachesMetadata = (at: ReturnType<typeof readFilters>, empty = false): Metadata =>
  listMetadata(
    '/coaches',
    at,
    {
      title: 'SoCal Club Soccer Coaches',
      description:
        'Find club soccer coaches in Los Angeles, Orange County, the Inland Empire, San Diego and Ventura by club, level and region, then message them directly.',
    },
    empty
  );

export default async function CoachesList({ filters, page }: Omit<ListProps, 'session'>) {
  const filtered = Object.keys(filters).length > 0;
  const { items, total } = await listCoaches({ ...filters, page });

  return (
    <>
      <PageHeader title="Club soccer coaches in Southern California" photo="drone">
        <p>See who coaches where, what level they run and which spots they have open.</p>
      </PageHeader>
      <FilterBar
        path="/coaches"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: 'Coach, club or team' },
          { name: 'level', label: 'Level', options: LEVELS, any: 'Any level' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
          { name: 'sort', label: 'Order', options: [{ value: 'active', label: 'Recently updated' }], any: 'Newest first' },
        ]}
      />
      <div className="page pb-16">
        {total > 0 ? (
          <>
            <ResultCount total={total} one="coach" many="coaches" />
            <ul className={COACH_GRID}>
              {items.map((coach) => (
                <li key={coach.userId}>
                  <CoachCard coach={coach} />
                </li>
              ))}
            </ul>
            <Pagination path="/coaches" filters={filters} page={page} total={total} />
          </>
        ) : (
          <EmptyState
            title={filtered ? 'No coaches match' : 'Be the first coach here'}
            action={
              <>
                {filtered && <Link href="/coaches" className="btn-outline">Show every coach</Link>}
                <Link href="/auth/signup?role=coach" className="btn-primary">Add your team</Link>
              </>
            }
          >
            {filtered
              ? 'Try a wider region or any level. If you coach here, add your team so players can find you.'
              : 'If you coach here, a free profile puts your team at the top of this list, so players can find you and write to you.'}
          </EmptyState>
        )}
      </div>
    </>
  );
}
