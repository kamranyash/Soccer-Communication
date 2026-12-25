import type { Metadata } from 'next';
import Link from 'next/link';
import CoachesOnly from '@/components/CoachesOnly';
import FilterBar from '@/components/FilterBar';
import PageHeader from '@/components/PageHeader';
import VerifyNotice from '@/components/VerifyNotice';
import { POST_LIST } from '@/components/cards';
import { OwnScrimmageRow, ScrimmageRow } from '@/components/game-cards';
import { EmptyState, Pagination, ResultCount } from '@/components/list-parts';
import { listOwnScrimmages, listScrimmages } from '@/lib/games';
import { listMetadata, type ListProps, type readFilters } from '@/lib/list-params';
import { LEVELS, REGION_NAMES, TEAM_GENDERS, TRYOUT_AGES } from '@/lib/options';
import { isMember } from '@/lib/session';


export const scrimmagesMetadata = (at: ReturnType<typeof readFilters>): Metadata =>
  listMetadata(
    '/scrimmages',
    at,
    {
      title: 'Club Soccer Scrimmages in Southern California',
      description:
        'For club soccer coaches: find a team to scrimmage by age group, level and region, or post your own team or open field for free.',
    },
    // Only coaches can open the list, so a searcher would land on a locked page.
    true
  );

export default async function ScrimmagesList({ filters, page, session }: ListProps) {
  if (session?.user.role !== 'COACH') return <CoachesOnly next="/scrimmages" isPlayer={session?.user.role === 'PLAYER'} />;
  const coachId = isMember(session) ? session.user.id : null;
  const [{ items, total }, own] = await Promise.all([
    listScrimmages({ ...filters, page }, coachId),
    coachId && page === 1 ? listOwnScrimmages(coachId) : [],
  ]);
  const filtered = Object.keys(filters).length > 0;

  return (
    <>
      <PageHeader
        title="Scrimmages"
        photo="drone"
        actions={
          <Link href="/scrimmages/create" className="btn-bib">
            Post a scrimmage
          </Link>
        }
      >
        <p>Say your age group and level, share an open field, or ask to play a team that already has one.</p>
      </PageHeader>
      <FilterBar
        path="/scrimmages"
        values={filters}
        fields={[
          { name: 'ageGroup', label: 'Age group', options: TRYOUT_AGES, any: 'Any age' },
          { name: 'level', label: 'Level', options: LEVELS, any: 'Any level' },
          { name: 'gender', label: 'Team', options: TEAM_GENDERS, any: 'Boys and girls' },
          { name: 'region', label: 'Region', options: REGION_NAMES, any: 'All of SoCal' },
          {
            name: 'field',
            label: 'Field',
            options: [
              { value: 'yes', label: 'Has a field' },
              { value: 'no', label: 'Needs a field' },
            ],
            any: 'Either',
          },
        ]}
      />
      <div className="page pb-16">
        {!coachId && (
          <div className="mt-6">
            <VerifyNotice>Verify your email to see fields and ask to play.</VerifyNotice>
          </div>
        )}
        {own.length > 0 && (
          <section className="pt-8">
            <h2 className="pb-5 text-heading">Yours</h2>
            <ul className={POST_LIST}>
              {own.map((scrimmage) => (
                <li key={scrimmage.id}>
                  <OwnScrimmageRow scrimmage={scrimmage} coachId={coachId!} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {total > 0 ? (
          <>
            <ResultCount total={total} one="team wants to play" many="teams want to play" />
            <ul className={POST_LIST}>
              {items.map((scrimmage) => (
                <li key={scrimmage.id}>
                  <ScrimmageRow scrimmage={scrimmage} />
                </li>
              ))}
            </ul>
            <Pagination path="/scrimmages" filters={filters} page={page} total={total} />
          </>
        ) : filtered ? (
          <EmptyState
            title="No scrimmages match"
            action={<Link href="/scrimmages" className="btn-outline">Show every scrimmage</Link>}
          >
            Try the age group above or below yours, or any level.
          </EmptyState>
        ) : (
          <EmptyState
            title={own.length > 0 ? 'No other teams right now' : 'No scrimmages posted right now'}
            action={
              own.length === 0 ? (
                <Link href="/scrimmages/create" className="btn-primary">Post a scrimmage</Link>
              ) : undefined
            }
          >
            Post your team with an age group, a level and a date. Coaches who want to play message you here.
          </EmptyState>
        )}
      </div>
    </>
  );
}
