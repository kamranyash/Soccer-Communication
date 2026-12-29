import type { Metadata } from 'next';
import Link from 'next/link';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import TryoutLinks from '@/components/TryoutLinks';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { SpotCard, POST_LIST } from '@/components/cards';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { LEVELS, POST_TYPES, REGION_NAMES, TRYOUT_AGES } from '@/lib/options';
import { listSpots } from '@/lib/queries';
import { currentSeason, seasonName } from '@/lib/seasons';


export const postsMetadata = (at: ReturnType<typeof readFilters>): Metadata =>
  listMetadata(
    '/posts',
    at,
    {
      title: `Youth Club Soccer Tryouts in Southern California ${seasonName(currentSeason() + 1)}`,
      description:
        'Upcoming club soccer tryouts and guest player spots across Southern California, from Los Angeles to San Diego. Filter by age group, level and region.',
    }
  );

export default async function PostsList({ filters, page, session }: ListProps) {
  const { items, total } = await listSpots({ ...filters, page });
  const isCoach = session?.user?.role === 'COACH';
  const filtered = Object.keys(filters).length > 0;

  return (
    <>
      <PageHeader
        title="Youth club soccer tryouts in Southern California"
        actions={
          <>
            {isCoach && (
              <Link href="/profile/posts" className="btn-ghost">
                My posts
              </Link>
            )}
            <Link href="/posts/create" className="btn-bib">
              Post an open spot
            </Link>
          </>
        }
      >
        <p>Tryouts and guest player spots, soonest first. Coaches post them here, and we check club websites every day for new dates.</p>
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
