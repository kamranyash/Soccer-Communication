import Link from 'next/link';
import ActionButton from '@/components/ActionButton';
import Face from '@/components/Face';
import { postCount, type Posted, type Reported, type UserRow } from '@/lib/admin-data';
import { formatDay, formatStamp, formatTime, fullName, joinParts } from '@/lib/format';
import { readPositions } from '@/lib/options';
import { dayOf } from '@/lib/tournament-dates';

/** When the site started saving when members were last here. */
export const SEEN_SINCE = dayOf('2026-12-25');

const dayNumber = (d: Date) => Date.parse(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d)}T00:00:00Z`) / 86400000;

/** "Today", "Yesterday", "5 days ago", then the date. */
export function daysAgo(date: Date) {
  const days = dayNumber(new Date()) - dayNumber(date);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return days < 14 ? `${days} days ago` : formatStamp(date).split(', ').slice(0, 2).join(', ');
}

/** The same, after other words. */
export const inSentence = (when: string) => when.replace(/^[TY]/, (c) => c.toLowerCase());

export const lastHere = (u: Pick<UserRow, 'lastSeenAt' | 'createdAt'>) =>
  u.lastSeenAt ? daysAgo(u.lastSeenAt) : u.createdAt < SEEN_SINCE ? 'Before Dec 25' : 'Not since signing up';

const ICONS = {
  overview: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  users: 'M9 11.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3.2 3.2 0 0 1 0 5.6M17.5 19a5.5 5.5 0 0 0-2.3-4.5',
  posts: 'M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.5',
  visitors: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
  new: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 8.5v7M8.5 12h7',
  player: 'M8.5 4 4 6.5 5.5 11 8 10v10h8V10l2.5 1L20 6.5 15.5 4a3.5 3.5 0 0 1-7 0Z',
  coach: 'M12 3.2 5 5.6v5.2c0 4.3 2.9 7.5 7 9 4.1-1.5 7-4.7 7-9V5.6ZM9.2 12l2 2 3.6-3.8',
  mail: 'M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5',
  reports: 'M6 21V4M6 4.5h11l-2 4 2 4H6',
  unfinished: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
};

export function Icon({ name, className = 'h-5 w-5' }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const TINTS = {
  blue: 'bg-[#E4ECFC] text-socal-blue',
  green: 'bg-[#E0F2E8] text-socal-turfdeep',
  night: 'bg-[#E3E7F0] text-socal-night',
  yellow: 'bg-[#FFF3C4] text-[#7A5700]',
};

/** A number that opens the list behind it. */
export function StatCard({ label, value, hint, icon, tint, href, className = '' }: { label: string; value: number; hint: string; icon: keyof typeof ICONS; tint: keyof typeof TINTS; href: string; className?: string }) {
  return (
    <Link href={href} prefetch={false} className={`card p-4 sm:p-5 ${className}`}>
      <span className={`float-right inline-flex h-9 w-9 items-center justify-center rounded-lg sm:float-none sm:h-10 sm:w-10 ${TINTS[tint]}`}>
        <Icon name={icon} />
      </span>
      <span className="block text-[2rem] font-extrabold leading-none tracking-tight sm:mt-3">{value.toLocaleString('en-US')}</span>
      <span className="mt-1.5 block font-semibold leading-snug">{label}</span>
      <span className="block text-sm leading-snug text-socal-slate">{hint}</span>
    </Link>
  );
}

export function Panel({ title, aside, children, className = '', flush = false }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={`card ${flush ? 'pt-5' : 'p-5'} ${className}`}>
      <div className={`flex items-baseline justify-between gap-4 ${flush ? 'px-5 pb-4' : ''}`}>
        <h2 className="text-subheading">{title}</h2>
        {aside}
      </div>
      {flush ? <div className="border-t border-socal-line">{children}</div> : children}
    </section>
  );
}

const ROLES = {
  PARENT: { label: 'Parent', look: 'bg-[#E4ECFC] text-socal-navy' },
  PLAYER: { label: 'Player', look: 'bg-[#E0F2E8] text-socal-turfdeep' },
  COACH: { label: 'Coach', look: 'bg-socal-night text-white' },
  VISITOR: { label: 'Didn’t finish', look: 'bg-[#FFF3C4] text-[#6B4C00]' },
};

export const RoleChip = ({ role }: { role: UserRow['role'] }) => <span className={`chip ${ROLES[role].look}`}>{ROLES[role].label}</span>;

/** A coach who can't see or message players yet. */
export const isWaiting = (u: Pick<UserRow, 'role' | 'admin' | 'coachProfile'>) => u.role === 'COACH' && !u.admin && !u.coachProfile?.approvedAt;

export function UserFace({ user, className }: { user: Pick<UserRow, 'role' | 'playerProfile' | 'coachProfile'>; className: string }) {
  const { coachProfile: coach, playerProfile: player } = user;
  return (
    <Face
      photoUrl={(coach ?? player)?.photoUrl}
      isCoach={user.role === 'COACH'}
      name={coach?.club}
      region={(coach ?? player)?.region}
      position={player?.position}
      className={className}
    />
  );
}

type Named = Parameters<typeof fullName>[0];

/** Parents don't give a name of their own, so they go by their children's. */
export function userName(u: { playerProfile?: Named; coachProfile?: Named; children: { playerProfile: Named }[] }) {
  const kids = u.children.map((c) => fullName({ firstName: c.playerProfile?.firstName }, 'a child'));
  const parent = kids.length ? `Parent of ${new Intl.ListFormat('en-US').format(kids)}` : 'No name yet';
  return fullName(u.coachProfile ?? u.playerProfile, parent);
}

/** Where to write to someone. For a child, that's their parent. */
export const reach = (u: Pick<UserRow, 'email'> & { parent: { email: string | null } | null }) => u.email ?? u.parent?.email ?? '';

const HEAD = 'hidden border-b border-socal-line bg-socal-mist px-5 py-2.5 text-sm font-semibold text-socal-slate lg:grid lg:gap-x-5';
const ROW = 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-3.5 leading-snug lg:gap-x-5';
const LIST = 'divide-y divide-socal-line';

/** One line a person. Each opens their page. */
export function UserRows({ users, short = false }: { users: UserRow[]; short?: boolean }) {
  const columns = short
    ? 'lg:grid-cols-[minmax(0,1fr)_6.5rem_6.5rem]'
    : 'lg:grid-cols-[minmax(0,1.5fr)_6.5rem_minmax(0,1.1fr)_3.5rem_5.5rem_7.5rem_7rem]';
  return (
    <>
      <div aria-hidden="true" className={`${HEAD} ${columns}`}>
        <span>Person</span>
        <span>Type</span>
        {!short && (
          <>
            <span>About</span>
            <span>Posts</span>
            <span>Messages</span>
            <span>Last here</span>
          </>
        )}
        <span>Joined</span>
      </div>
      <ul className={LIST}>
        {users.map((user, i) => {
          const { coachProfile: coach, playerProfile: player } = user;
          const about = coach ? joinParts(coach.club, coach.region) : joinParts(player?.ageGroup, readPositions(player?.position)[0] ?? player?.position, player?.region);
          const extra = 'hidden lg:block';
          return (
            <li key={user.id} className={short && i > 3 ? 'max-sm:hidden' : undefined}>
              <Link href={`/admin/users/${user.id}`} prefetch={false} className={`${ROW} ${columns} hover:bg-socal-mist`}>
                <span className="flex min-w-0 items-center gap-3">
                  <UserFace user={user} className="h-10 w-10" />
                  <span className="min-w-0">
                    <span className="block font-bold [overflow-wrap:anywhere] lg:truncate">{userName(user)}</span>
                    <span className="block text-sm text-socal-slate [overflow-wrap:anywhere] lg:truncate lg:text-[0.9375rem]">{user.parent && 'Parent: '}{reach(user)}</span>
                    {!user.emailVerified && <span className="block text-sm font-semibold text-socal-red">Email not verified</span>}
                    {isWaiting(user) && <span className="block text-sm font-semibold text-[#7A5700]">Waiting for approval</span>}
                  </span>
                </span>
                <span className="text-right lg:text-left">
                  <RoleChip role={user.role} />
                  <span className="mt-1 block text-sm text-socal-slate lg:hidden">{daysAgo(user.createdAt)}</span>
                </span>
                {!short && (
                  <>
                    <span className={`${extra} text-[0.9375rem]`}>{about.join(', ') || (user.role === 'PARENT' && `${user.children.length} ${user.children.length === 1 ? 'child' : 'children'}`) || <span className="text-socal-slate">Nothing yet</span>}</span>
                    <span className={extra}><span className="sr-only">Posts: </span>{postCount(user)}</span>
                    <span className={extra}><span className="sr-only">Messages sent: </span>{user._count.sentMessages}</span>
                    <span className={`${extra} text-[0.9375rem]`}><span className="sr-only">Last here: </span>{user.parent ? 'See parent' : lastHere(user)}</span>
                  </>
                )}
                <span className={`${extra} text-[0.9375rem]`}><span className="sr-only">Joined: </span>{daysAgo(user.createdAt)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export const whenText = (when: Date | string) => (typeof when === 'string' ? when : `${formatDay(when)}, ${formatTime(when)}`);

/** One line a post. The title opens it on the site, the name opens the person. */
export function PostedRows({ items, kinds, withPoster = true }: { items: Posted[]; kinds: Record<Posted['kind'], { one: string }>; withPoster?: boolean }) {
  const columns = withPoster
    ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.1fr)_7.5rem_7rem]'
    : 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.1fr)_7.5rem_7rem]';
  return (
    <>
      <div aria-hidden="true" className={`${HEAD} ${columns}`}>
        <span>Post</span>
        {withPoster && <span>Posted by</span>}
        <span>When and where</span>
        <span>Answers</span>
        <span>Posted</span>
      </div>
      <ul className={LIST}>
        {items.map((p) => (
          <li key={p.kind + p.id} className={`grid gap-x-5 gap-y-1 px-5 py-3.5 leading-snug lg:items-center ${columns}`}>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-socal-slate">
                {kinds[p.kind].one}
                {p.state && <span className="text-socal-red">, {p.state.toLowerCase()}</span>}
              </span>
              <Link href={p.href} prefetch={false} className="block font-bold [overflow-wrap:anywhere] hover:text-socal-blue hover:underline">
                {p.title}
              </Link>
            </span>
            {withPoster && (
              <span className="min-w-0">
                <Link href={`/admin/users/${p.by.id}`} prefetch={false} className="link [overflow-wrap:anywhere]">
                  {userName(p.by) === 'No name yet' ? reach(p.by) : userName(p.by)}
                </Link>
              </span>
            )}
            <span className="text-[0.9375rem]">
              {whenText(p.when)}
              {p.region && <span className="block text-socal-slate">{p.region}</span>}
            </span>
            <span className={`text-[0.9375rem] ${p.answers ? '' : 'hidden text-socal-slate lg:block'}`}>{p.answers ?? (p.kind === 'tryout' || p.kind === 'guest' ? 'By message' : 'None yet')}</span>
            <span className="text-[0.9375rem] text-socal-slate">
              <span className="lg:hidden">Posted {inSentence(daysAgo(p.createdAt))}</span>
              <span className="hidden lg:inline">{daysAgo(p.createdAt)}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One report each: who it's about, what they said, and who sent it. */
export const ReportRows = ({ reports }: { reports: Reported[] }) => (
  <ul className={LIST}>
    {reports.map((r) => (
      <li key={r.id} className="gap-x-8 px-5 py-4 leading-snug sm:flex sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-bold">{r.why}</p>
          <p className="[overflow-wrap:anywhere]">
            About{' '}
            {r.target ? (
              <Link href={`/admin/users/${r.target.id}`} prefetch={false} className="link">
                {userName(r.target)}
              </Link>
            ) : (
              `a ${r.targetType} whose account is deleted`
            )}
          </p>
          {r.details && <p className="mt-2 max-w-[65ch] whitespace-pre-line [overflow-wrap:anywhere]">{r.details}</p>}
          <p className="mt-2 text-[0.9375rem] text-socal-slate [overflow-wrap:anywhere]">
            Sent by{' '}
            <Link href={`/admin/users/${r.reporter.id}`} prefetch={false} className="link">
              {userName(r.reporter)}
            </Link>{' '}
            {r.conversationId ? 'from their conversation' : 'from a profile'}, {inSentence(daysAgo(r.createdAt))}
          </p>
        </div>
        <div className="mt-3 shrink-0 sm:mt-0">
          <ActionButton
            url={`/api/admin/reports/${r.id}`}
            method={r.status === 'handled' ? 'DELETE' : 'POST'}
            label={r.status === 'handled' ? 'Open again' : 'Mark as handled'}
            busyLabel="Saving"
            className="btn-outline"
          />
        </div>
      </li>
    ))}
  </ul>
);

export const Pages = ({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) =>
  pages > 1 ? (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 pt-6">
      {page > 1 ? <Link className="btn-outline" prefetch={false} href={href(page - 1)}>Back</Link> : <span />}
      <span className="text-socal-slate">
        Page {page} of {pages}
      </span>
      {page < pages ? <Link className="btn-outline" prefetch={false} href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  ) : null;

/** Links that narrow a list, with how many each leaves. */
export const Choices = ({ label, items }: { label: string; items: { name: string; href: string; count: number; current: boolean }[] }) => (
  <nav aria-label={label} className="flex flex-wrap gap-2">
    {items.map((item) => (
      <Link
        key={item.name}
        href={item.href}
        prefetch={false}
        aria-current={item.current ? 'true' : undefined}
        className="rounded-lg bg-white px-3 py-1.5 font-semibold text-socal-slate shadow-card hover:text-socal-ink aria-[current=true]:bg-socal-night aria-[current=true]:text-white"
      >
        {item.name} <span className="font-normal">{item.count.toLocaleString('en-US')}</span>
      </Link>
    ))}
  </nav>
);

/** The page number and search words in the address. */
export function readList(params: Record<string, string | string[] | undefined>) {
  const text = typeof params.search === 'string' ? params.search : '';
  return {
    search: text.replace(/\0/g, '').trim().slice(0, 80),
    page: Math.min(Math.max(parseInt(String(params.page), 10) || 1, 1), 10000),
  };
}
