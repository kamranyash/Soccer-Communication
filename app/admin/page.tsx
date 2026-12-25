import Link from 'next/link';
import AdminPage from '@/components/admin/AdminPage';
import ActionButton from '@/components/ActionButton';
import DayChart, { plural } from '@/components/admin/DayChart';
import { daysAgo, inSentence, Panel, reach, ReportRows, SEEN_SINCE, StatCard, userName, UserRows } from '@/components/admin/parts';
import { adminMetadata, requireAdmin } from '@/lib/admin';
import { countActive, countDays, countGroups, countListed, countReports, KINDS, listPosted, listReports, newestUsers, waitingCoaches } from '@/lib/admin-data';
import { formatFullDay, joinParts } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const generateMetadata = adminMetadata('Admin');

const DAYS = 30;

/** Everything at a glance. Only the owner can open it. */
export default async function OverviewPage() {
  await requireAdmin();
  const [groups, days, active, listed, newest, posted, waiting, reports, reported] = await Promise.all([
    countGroups(),
    countDays(DAYS),
    countActive(),
    countListed(),
    newestUsers(6),
    listPosted(),
    waitingCoaches(5),
    listReports({ status: 'pending' }),
    countReports(),
  ]);
  const total = (list: { value: number }[]) => list.reduce((sum, d) => sum + d.value, 0);
  const lately = (n: number) => `${n} new this week`;
  const all = <Link href="/admin/users" prefetch={false} className="link whitespace-nowrap">See all</Link>;

  const charts = [
    { title: 'Sign-ups', unit: 'sign-up', days: days.signups },
    { title: 'Visits', unit: 'visit', days: days.visits },
    { title: 'New posts', unit: 'post', days: days.posts },
    { title: 'Messages sent', unit: 'message', days: days.messages },
  ];

  return (
    <AdminPage tab="/admin">
      <div className="space-y-4 sm:space-y-5">
        {waiting.length > 0 && (
          <Panel
            title="Coaches waiting for approval"
            flush
            aside={groups.waiting > waiting.length && <Link href="/admin/users?show=waiting" prefetch={false} className="link whitespace-nowrap">See all {groups.waiting}</Link>}
          >
            <ul className="divide-y divide-socal-line">
              {waiting.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5 leading-snug">
                  <div className="min-w-0">
                    <Link href={`/admin/users/${u.id}`} prefetch={false} className="font-bold [overflow-wrap:anywhere] hover:text-socal-blue hover:underline">
                      {userName(u)}
                    </Link>
                    <span className="block text-[0.9375rem] text-socal-slate [overflow-wrap:anywhere]">
                      {joinParts(u.coachProfile?.club, u.coachProfile?.teamName, u.coachProfile?.region).join(', ') || 'No club or team yet'}
                    </span>
                    <span className="block text-[0.9375rem] text-socal-slate [overflow-wrap:anywhere]">
                      {reach(u)}
                      {!u.emailVerified && <span className="font-semibold text-socal-red">, not verified</span>}
                    </span>
                  </div>
                  <ActionButton url={`/api/admin/users/${u.id}/approval`} label="Approve" busyLabel="Approving" className="btn-primary" />
                </li>
              ))}
            </ul>
          </Panel>
        )}
        {reports.length > 0 && (
          <Panel
            title="Open reports"
            flush
            aside={reported.open > 3 && <Link href="/admin/reports" prefetch={false} className="link whitespace-nowrap">See all {reported.open}</Link>}
          >
            <ReportRows reports={reports.slice(0, 3)} />
          </Panel>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <StatCard label="Users" value={groups.all} hint={lately(days.week.all)} icon="users" tint="blue" href="/admin/users" className="col-span-2" />
          <StatCard label="New today" value={days.signups[DAYS - 1].value} hint="Since midnight" icon="new" tint="blue" href="/admin/users" />
          <StatCard label="Players" value={groups.players} hint={lately(days.week.players)} icon="player" tint="green" href="/admin/users?show=players" />
          <StatCard label="Parents" value={groups.parents} hint={lately(days.week.parents)} icon="users" tint="green" href="/admin/users?show=parents" />
          <StatCard label="Coaches" value={groups.coaches} hint={lately(days.week.coaches)} icon="coach" tint="night" href="/admin/users?show=coaches" />
          <StatCard label="Not verified" value={groups.unverified} hint="Haven’t confirmed their email" icon="mail" tint="yellow" href="/admin/users?show=unverified" />
          <StatCard label="Didn’t finish" value={groups.unfinished} hint="Never chose player, parent or coach" icon="unfinished" tint="yellow" href="/admin/users?show=unfinished" />
        </div>

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
          <Panel title="Active members">
            <dl className="mt-4 grid grid-cols-3 gap-4">
              {[
                { label: 'Today', sub: 'Last 24 hours', value: active.day },
                { label: 'This week', sub: 'Last 7 days', value: active.week },
                { label: 'This month', sub: 'Last 30 days', value: active.month },
              ].map((a) => (
                <div key={a.label} className="flex flex-col">
                  <dt className="order-2 mt-1.5 font-semibold leading-snug">
                    {a.label}
                    <span className="block text-sm font-normal text-socal-slate">{a.sub}</span>
                  </dt>
                  <dd className="text-[2rem] font-extrabold leading-none tracking-tight">{a.value.toLocaleString('en-US')}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 border-t border-socal-line pt-3 text-sm leading-snug text-socal-slate">
              Members who opened the site while signed in, each counted once. Your own account is left out. Counting since{' '}
              {formatFullDay(SEEN_SINCE)}.
            </p>
          </Panel>
          <Panel title="On the site now">
            <ul className="mt-2 divide-y divide-socal-line">
              {listed.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} prefetch={false} className="flex justify-between gap-4 py-2 leading-snug hover:text-socal-blue">
                    {l.label}
                    <span className="font-bold">{l.value.toLocaleString('en-US')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <section aria-label={`The last ${DAYS} days`} className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 py-px sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0">
          {charts.map((chart) => (
            <div key={chart.title} className="card w-[86%] shrink-0 snap-start overflow-visible p-5 sm:w-auto">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-subheading">{chart.title}</h2>
                <p className="text-sm text-socal-slate">
                  {total(chart.days).toLocaleString('en-US')} in {DAYS} days
                </p>
              </div>
              <DayChart unit={chart.unit} days={chart.days} className="mt-4 h-40" />
            </div>
          ))}
        </section>

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="Newest sign-ups" aside={all} flush>
            <UserRows users={newest} short />
          </Panel>
          <Panel title="Newest posts" aside={<Link href="/admin/posts" prefetch={false} className="link whitespace-nowrap">See all</Link>}>
            {posted.length === 0 && <p className="mt-3 text-socal-slate">No member has posted anything yet.</p>}
            <ul className="mt-2 divide-y divide-socal-line">
              {posted.slice(0, 6).map((p, i) => (
                <li key={p.kind + p.id} className={`py-3 leading-snug ${i > 2 ? 'max-sm:hidden' : ''}`}>
                  <Link href={p.href} prefetch={false} className="block truncate font-bold hover:text-socal-blue hover:underline">
                    {p.title}
                  </Link>
                  <span className="text-[0.9375rem] text-socal-slate">
                    {KINDS[p.kind].one} by{' '}
                    <Link href={`/admin/users/${p.by.id}`} prefetch={false} className="link">
                      {userName(p.by)}
                    </Link>
                    , {inSentence(daysAgo(p.createdAt))}
                  </span>
                </li>
              ))}
            </ul>
            {posted.length > 6 && <p className="border-t border-socal-line pt-3 text-sm text-socal-slate">{plural(posted.length, 'post')} in all</p>}
          </Panel>
        </div>
      </div>
    </AdminPage>
  );
}
