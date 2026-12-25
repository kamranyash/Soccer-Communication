import type { Metadata } from 'next';
import Link from 'next/link';
import ChildSwitch from '@/components/ChildSwitch';
import ConversationList, { isUnread } from '@/components/ConversationList';
import PageHeader from '@/components/PageHeader';
import TryoutAlerts from '@/components/TryoutAlerts';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { DateTile, PlayerCard, POST_LIST, Row, SpotCard } from '@/components/cards';
import { TournamentRow } from '@/components/lists/TournamentsList';
import { getAlert } from '@/lib/alerts';
import { listFixtures, type Fixture } from '@/lib/fixtures';
import { daysAway, formatDate, formatMonth, formatWeekday } from '@/lib/format';
import { missingFrom } from '@/lib/missing';
import { regionByName, SIDES } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import {
  getOwnCoach,
  getOwnPlayer,
  listConversations,
  listPlayers,
  listSpots,
  type Filters,
  type OwnPlayer,
} from '@/lib/queries';
import { currentSeason } from '@/lib/seasons';
import { requireUser, seesPlayers } from '@/lib/session';
import { listTournaments } from '@/lib/tournaments';

export const metadata: Metadata = { title: 'Home', robots: { index: false } };

/** Phones get the first two of a list. The rest are behind its link. */
const SHORT = 'max-sm:[&>li:nth-child(n+3)]:hidden';

function Section({
  title,
  more,
  note,
  className = '',
  children,
}: {
  title: string;
  more?: { href: string; label: string };
  note?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4">
        <h2 className="text-heading">{title}</h2>
        {more && (
          <Link href={more.href} className="link">
            {more.label}
          </Link>
        )}
        {note && <p className="w-full text-socal-slate">{note}</p>}
      </div>
      {children}
    </section>
  );
}

/** The next thing on the calendar, with its day on a yellow bib. */
function NextUp({ fixture: f, at }: { fixture: Fixture; at: Date }) {
  return (
    <Link href={f.href} className="group mt-6 flex items-center gap-5 sm:mt-8 sm:gap-7">
      <time
        dateTime={at.toISOString()}
        className="flex h-[7.25rem] w-[6.25rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-socal-bib leading-none text-socal-ink sm:h-36 sm:w-32"
      >
        <span className="font-semibold">{formatWeekday(at)}</span>
        <span className="mt-1 font-display text-[3.25rem] font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-[4.25rem]">{formatDate(at)}</span>
        <span className="mt-1 font-semibold">{formatMonth(at)}</span>
      </time>
      <span className="min-w-0 leading-snug">
        <span className="block font-semibold text-socal-bib">{f.onNow ? 'On now' : daysAway(at)}</span>
        <span className="mt-1 block font-display text-heading font-extrabold text-white [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4">
          {f.title}
        </span>
        <span className="mt-1.5 block text-base sm:text-lg">{f.time}</span>
        <span className="block text-base sm:text-lg">{f.place}</span>
        <span className="mt-1.5 block text-base">
          {f.line}
          {f.state && <strong className="font-semibold">. {f.state}</strong>}
        </span>
      </span>
    </Link>
  );
}

function FixtureRow({ fixture: f }: { fixture: Fixture }) {
  const tone = f.cancelled ? 'bg-socal-red text-white' : f.open ? 'bg-socal-bib text-socal-ink' : 'bg-socal-mist text-socal-ink';
  return (
    <Row
      as="h3"
      href={f.href}
      lead={<DateTile date={f.at} note={f.onNow ? 'On now' : undefined} empty="Any date" />}
      title={f.title}
      line={f.line}
      chips={f.state && <span className={`chip ${tone}`}>{f.state}</span>}
      time={f.time}
      place={f.place}
    />
  );
}

const listUrl = (path: string, filters: Filters) => {
  const query = new URLSearchParams(filters as Record<string, string>);
  return query.size ? `${path}?${query}` : path;
};

/** The first of these searches that finds anything, so a quiet area doesn't leave a gap. */
async function firstFound<T>(searches: Filters[], find: (f: Filters) => Promise<{ items: T[]; total: number }>) {
  for (const filters of searches) {
    const found = await find(filters);
    if (found.total > 0) return { ...found, filters };
  }
  return null;
}

/** Tryouts for a player's age where they live, or as close to that as there is. */
async function Tryouts({ player, alerts }: { player: OwnPlayer | null; alerts: React.ReactNode }) {
  const region = regionByName(player?.region)?.name;
  const ageGroup = player?.ageGroup || undefined;
  const suits = SIDES.find((side) => side === player?.gender);
  const found = await firstFound(
    [...(region && ageGroup ? [{ ageGroup, region }] : []), ...(ageGroup ? [{ ageGroup }] : []), ...(region ? [{ region }] : []), {}],
    (f) => listSpots({ ...f, suits }, 4)
  );
  if (!found) return <>{alerts}</>;
  const { ageGroup: age, region: area } = found.filters;
  const wanted = [ageGroup && [ageGroup, suits?.toLowerCase()].filter(Boolean).join(' '), region].filter(Boolean).join(' in ');
  const others = [ageGroup && !age && 'for other ages', region && !area && 'in other areas'].filter(Boolean).join(' and ');
  return (
    <Section
      title={`${[age, suits?.toLowerCase(), 'tryouts'].filter(Boolean).join(' ').replace(/^./, (c) => c.toUpperCase())} in ${area ?? 'Southern California'}`}
      note={others ? `Nothing listed for ${wanted} yet. These are ${others}.` : undefined}
      more={{
        href: listUrl('/posts', found.filters),
        // The list it opens has boys and girls together, so the number would be off.
        label: found.total <= found.items.length ? 'Search tryouts' : suits ? `See all${age ? ` ${age}` : ''} tryouts` : `See all ${found.total}`,
      }}
    >
      <ul className={POST_LIST}>
        {found.items.map((spot) => (
          <li key={spot.id}>
            <SpotCard spot={spot} as="h3" />
          </li>
        ))}
      </ul>
      {alerts && <div className="mt-6">{alerts}</div>}
    </Section>
  );
}

async function Players({ region, sees }: { region?: string; sees: boolean }) {
  const found = await firstFound([...(region ? [{ region }] : []), {}], (f) => listPlayers(f, sees));
  if (!found) return null;
  return (
    <Section
      title={`New players in ${found.filters.region ?? 'Southern California'}`}
      more={{ href: listUrl('/players', found.filters), label: found.total > 3 ? `See all ${found.total}` : 'Search players' }}
    >
      <ul className="grid gap-2.5 sm:grid-cols-3 sm:gap-5">
        {found.items.slice(0, 3).map((player) => (
          <li key={player.userId}>
            <PlayerCard player={player} linked={sees} as="p" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

async function Tournaments({ region, going }: { region?: string; going: Set<string> }) {
  const found = await firstFound([...(region ? [{ region }] : []), {}], listTournaments);
  const items = found?.items.filter((t) => !going.has(t.id)).slice(0, 3) ?? [];
  if (!found || !items.length) return null;
  return (
    <Section
      title={`Tournaments in ${found.filters.region ?? 'Southern California'}`}
      more={{ href: listUrl('/tournaments', found.filters), label: `See all ${found.total}` }}
    >
      <ul className={`${POST_LIST} ${SHORT}`}>
        {items.map((t) => (
          <li key={t.id}>
            <TournamentRow tournament={t} as="h3" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ProfilePrompt({ hidden, missing, isCoach, child }: { hidden: boolean; missing: string[]; isCoach: boolean; child?: string }) {
  const whose = child ? `${child}’s` : 'your';
  return (
    <Section title={hidden ? `${child ? whose : 'Your'} profile is hidden` : `Finish ${whose} profile`}>
      <p>
        {hidden
          ? `Nobody can find ${child ?? 'you'} until you turn it back on under “Who can find ${child ?? 'you'}”.`
          : `Still missing: ${missing.join(', ')}. ${isCoach ? 'Players' : 'Coaches'} look at this before they write to you.`}
      </p>
      <Link href="/profile" className="btn-outline mt-4">
        {hidden ? 'Open the profile' : 'Fill it in'}
      </Link>
    </Section>
  );
}

const ACTIONS = {
  COACH: [
    { href: '/posts/create', label: 'Post an open spot' },
    { href: '/scrimmages/create', label: 'Post a scrimmage' },
  ],
  PLAYER: [
    { href: '/pickup/create', label: 'Post a pickup game' },
    { href: '/coaches', label: 'Find coaches' },
  ],
};

/** Where members land after signing in. */
export default async function MemberHome() {
  const user = await requireUser('/home');
  const isCoach = user.role === 'COACH';
  const verified = !!user.emailVerified;
  const sees = seesPlayers({ user });
  // For a parent, everything here is about the child they have open.
  const child = user.children?.find((c) => c.id === user.id)?.name;
  const [coach, player, alert, fixtures, conversations] = await Promise.all([
    isCoach ? getOwnCoach(user.id) : null,
    isCoach ? null : getOwnPlayer(user.id),
    isCoach ? null : getAlert(user.id),
    listFixtures(user, child),
    listConversations(user),
  ]);
  const profile = coach ?? player;
  const region = regionByName(profile?.region);
  const firstName = profile?.firstName?.trim();

  const missing = missingFrom(coach, player);
  const unfinished = verified && !!profile && (!profile.isPublic || missing.length > 0);
  // Unread first, otherwise newest first as they came.
  const inbox = [...conversations].sort((a, b) => Number(isUnread(b, user.id)) - Number(isUnread(a, user.id)));

  const next = fixtures.find((f) => f.at && !f.cancelled);
  const later = fixtures.filter((f) => f !== next);
  const [first, second] = ACTIONS[isCoach ? 'COACH' : 'PLAYER'];

  return (
    <>
      <PageHeader
        title={child ? `Next up for ${child}` : firstName ? `Hi ${firstName}` : 'Welcome'}
        above={user.children && <ChildSwitch kids={user.children} current={user.id} />}
        photo={regionPhoto(region?.slug) ?? 'drone'}
        flat
        actions={
          verified && (
            <>
              {/* The bib is already on the date when there is one. */}
              <Link href={first.href} className={next ? 'btn-ghost' : 'btn-bib'}>
                {first.label}
              </Link>
              <Link href={second.href} className="btn-ghost max-sm:hidden">
                {second.label}
              </Link>
            </>
          )
        }
      >
        {next?.at ? (
          <NextUp fixture={next} at={next.at} />
        ) : (
          <p>
            {child
              ? `Nothing on the calendar yet. Pickup games and tournaments you join for ${child} show up here.`
              : isCoach
              ? 'Nothing on your calendar yet. Tryouts, scrimmages and tournaments you post or join show up here.'
              : 'Nothing on your calendar yet. Pickup games and tournaments you join show up here.'}
          </p>
        )}
      </PageHeader>

      <div className="page pb-16 pt-8 sm:pt-12">
        {!verified && (
          <div className="mb-8">
            <VerifyNotice>Verify your email to fill in your profile, appear in the directory and send messages.</VerifyNotice>
          </div>
        )}
        {verified && !sees && (
          <div className="mb-8">
            <WaitingNotice />
          </div>
        )}
        <div className="grid gap-x-16 gap-y-10 sm:gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-10 sm:space-y-12">
            {later.length > 0 && (
              <Section
                title={next ? 'After that' : 'Your games'}
                more={{ href: '/profile/posts', label: 'See all' }}
              >
                <ul className={`${POST_LIST} ${SHORT}`}>
                  {later.slice(0, 3).map((fixture) => (
                    <li key={fixture.id}>
                      <FixtureRow fixture={fixture} />
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {isCoach ? (
              <>
                {verified && <Players region={region?.name} sees={sees} />}
                <Tournaments region={region?.name} going={new Set(fixtures.map((f) => f.id))} />
              </>
            ) : (
              <Tryouts
                player={player}
                alerts={
                  verified && (
                    <TryoutAlerts
                      // Starts over when a parent opens another child, or once it's saved.
                      key={[user.id, alert?.ageGroup, alert?.gender, alert?.region].join()}
                      saved={alert}
                      start={{ ageGroup: player?.ageGroup ?? '', gender: player?.gender ?? '', region: region?.name ?? '' }}
                      email={user.email}
                      season={currentSeason() + 1}
                    />
                  )
                }
              />
            )}
          </div>

          {/* On a phone these come first: a message or a gap in the profile is waiting on you. */}
          <aside className={`order-first min-w-0 space-y-10 lg:order-none ${inbox.length || unfinished ? '' : 'max-lg:hidden'}`}>
            {inbox.length > 0 ? (
              <Section title="Messages" more={{ href: '/profile/messages', label: 'See all' }}>
                <ConversationList conversations={inbox.slice(0, 3)} userId={user.id} className={SHORT} />
              </Section>
            ) : (
              sees && (
                <Section title="Messages" className="max-lg:hidden">
                  <p className="border-t border-socal-line pt-4 text-socal-slate">
                    None yet. Open {isCoach ? 'a player’s' : 'a coach’s'} page to write first.
                  </p>
                </Section>
              )
            )}
            {unfinished && <ProfilePrompt hidden={!profile.isPublic} missing={missing} isCoach={isCoach} child={child} />}
          </aside>
        </div>
      </div>
    </>
  );
}
