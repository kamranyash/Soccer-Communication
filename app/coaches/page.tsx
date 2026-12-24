import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { CoachCard, COACH_GRID } from '@/components/cards';
import { listMetadata, readFilters, type SearchParams } from '@/lib/list-params';
import { LEVELS, REGION_NAMES } from '@/lib/options';
import { listCoaches } from '@/lib/queries';

type Props = { searchParams: SearchParams };
const read = (params: SearchParams) => readFilters(params, ['search', 'level', 'region', 'sort']);

export const generateMetadata = ({ searchParams }: Props): Metadata =>
  listMetadata('/coaches', read(searchParams), {
    title: 'SoCal Club Soccer Coaches',
    description:
      'Find club soccer coaches in Los Angeles, Orange County, the Inland Empire, San Diego and Ventura by club, level and region, then message them directly.',
  });

export default async function CoachesPage({ searchParams }: Props) {
  const { filters, page } = read(searchParams);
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
            title="No coaches match"
            action={
              <>
                <Link href="/coaches" className="btn-outline">Show every coach</Link>
                <Link href="/auth/signup?role=coach" className="btn-primary">Add your team</Link>
              </>
            }
          >
            Try a wider region or any level. If you coach here, add your team so players can find you.
          </EmptyState>
        )}
      </div>
    </>
  );
}
