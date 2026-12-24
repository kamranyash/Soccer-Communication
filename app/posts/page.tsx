import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import TryoutLinks from '@/components/TryoutLinks';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { SpotCard, POST_LIST } from '@/components/cards';
import { listMetadata, readFilters, type SearchParams } from '@/lib/list-params';
import { LEVELS, POST_TYPES, REGION_NAMES, TRYOUT_AGES } from '@/lib/options';
import { listSpots } from '@/lib/queries';
import { getSession } from '@/lib/session';

type Props = { searchParams: SearchParams };
const read = (params: SearchParams) => readFilters(params, ['search', 'type', 'ageGroup', 'level', 'region']);

export const generateMetadata = ({ searchParams }: Props): Metadata =>
  listMetadata('/posts', read(searchParams), {
    title: 'SoCal Club Soccer Tryouts and Guest Player Spots',
    description:
      'Upcoming club soccer tryouts and guest player openings in Los Angeles, Orange County, the Inland Empire, San Diego and Ventura. Filter by age group, level and region.',
  });

export default async function PostsPage({ searchParams }: Props) {
  const { filters, page } = read(searchParams);
  const [{ items, total }, session] = await Promise.all([listSpots({ ...filters, page }), getSession()]);
  const isCoach = session?.user?.role === 'COACH';
  const filtered = Object.keys(filters).length > 0;

  return (
    <>
      <PageHeader
        title="Tryouts and guest player spots"
        actions={
          <>
            {isCoach && (
              <Link href="/posts/my-posts" className="btn-ghost">
                My posts
              </Link>
            )}
            <Link href="/posts/create" className="btn-bib">
              Post an open spot
            </Link>
          </>
        }
      >
        <p>Posted by coaches here or found on club websites across Southern California, soonest first.</p>
      </PageHeader>
      <FilterBar
        path="/posts"
        values={filters}
        fields={[
          { name: 'search', label: 'Search', placeholder: 'Club, city or position' },
          { name: 'type', label: 'Type', options: POST_TYPES, any: 'Any type' },
          { name: 'ageGroup', label: 'Age group', options: TRYOUT_AGES, any: 'Any age' },
          { name: 'level', label: 'Level', options: LEVELS, any: 'Any level' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
        ]}
      />
      <div className="page pb-16">
        {total > 0 ? (
          <>
            <ResultCount total={total} one="tryout or guest spot" many="tryouts and guest spots" />
            <ul className={POST_LIST}>
              {items.map((spot) => (
                <li key={spot.id}>
                  <SpotCard spot={spot} />
                </li>
              ))}
            </ul>
            <Pagination path="/posts" filters={filters} page={page} total={total} />
          </>
        ) : filtered ? (
          <EmptyState
            title="No open spots match"
            action={<Link href="/posts" className="btn-outline">Show everything</Link>}
          >
            Try a wider region, another age group or any level. New ones are added every day.
          </EmptyState>
        ) : (
          <EmptyState
            title="No open spots posted right now"
            action={
              <>
                <Link href="/posts/create" className="btn-primary">Post an open spot</Link>
                <Link href="/auth/signup" className="btn-outline">Create a player profile</Link>
              </>
            }
          >
            Coaches, yours would be the first one players see. Players, put your profile up now so coaches can find
            you by position before they post.
          </EmptyState>
        )}
        <div className="mt-14">
          <TryoutLinks />
        </div>
      </div>
    </>
  );
}
