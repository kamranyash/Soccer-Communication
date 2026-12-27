import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import ChildSwitch from '@/components/ChildSwitch';
import ConversationList, { isUnread } from '@/components/ConversationList';
import TryoutAlerts from '@/components/TryoutAlerts';
import VerifyNotice from '@/components/VerifyNotice';
import WaitingNotice from '@/components/WaitingNotice';
import { DateTile, PlayerCard, POST_LIST, Row } from '@/components/cards';
import Album, { NewSticker } from '@/components/home/Album';
import Kickoff from '@/components/home/Kickoff';
import PlayProvider from '@/components/home/PlayProvider';
import Posters from '@/components/home/Posters';
import Streak from '@/components/home/Streak';
import { ProfileTile, StickerTile, UnreadTile } from '@/components/home/ThirdTile';
import { BlankTicket, Ticket } from '@/components/home/Ticket';
import { getAlert } from '@/lib/alerts';
import { prisma } from '@/lib/db';
import { listFixtures, type Fixture } from '@/lib/fixtures';
import { memberName, pacificHour } from '@/lib/format';
import { getWall } from '@/lib/home-posters';
import { missingFrom } from '@/lib/missing';
import { regionByName } from '@/lib/options';
import { regionPhoto } from '@/lib/photos';
import { getPlay } from '@/lib/play';
import { getOwnCoach, getOwnPlayer, listConversations, listPlayers, type Filters } from '@/lib/queries';
import { currentSeason } from '@/lib/seasons';
import { getSession, requireUser, seesPlayers } from '@/lib/session';
import type { Done } from '@/lib/stickers';

export const metadata: Metadata = { title: 'Home', robots: { index: false } };

/** Phones get the first two of a list. The rest are behind its link. */
const SHORT = 'max-sm:[&>li:nth-child(n+3)]:hidden';

function Section({ title, more, children }: { title: string; more?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-4">
        <h2 className="text-heading">{title}</h2>
        {more && (
          <Link href={more.href} className="link">
            {more.label}
          </Link>
        )}
      </div>
      {children}
    </section>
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

/** New players where a coach is, or anywhere if there are none yet. */
async function Players({ region, sees }: { region?: string; sees: boolean }) {
  const searches: Filters[] = [...(region ? [{ region }] : []), {}];
  for (const filters of searches) {
    const { items, total } = await listPlayers(filters, sees);
    if (!total) continue;
    return (
      <Section
        title={`New players in ${filters.region ?? 'Southern California'}`}
        more={{ href: filters.region ? `/players?${new URLSearchParams({ region: filters.region })}` : '/players', label: total > 4 ? `See all ${total}` : 'Search players' }}
      >
        <ul className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 max-sm:[&>li:nth-child(n+4)]:hidden">
          {items.slice(0, 4).map((player) => (
            <li key={player.userId}>
              <PlayerCard player={player} linked={sees} as="p" />
            </li>
          ))}
        </ul>
      </Section>
    );
  }
  return null;
}

/** What someone has ever done here, for their stickers. */
async function whatTheyDid(id: string, isCoach: boolean) {
  const one = { select: { userId: true } } as const;
  const [joined, hosted, entered, ran, posted, scrimmage] = await Promise.all([
    prisma.pickupPlayer.findFirst({ where: { userId: id }, ...one }),
    prisma.pickupGame.findFirst({ where: { hostId: id }, select: { id: true } }),
    prisma.tournamentEntry.findFirst({ where: { userId: id }, ...one }),
    prisma.tournament.findFirst({ where: { coachId: id }, select: { id: true } }),
    isCoach ? prisma.post.findFirst({ where: { coachUserId: id }, select: { id: true } }) : null,
    isCoach ? prisma.scrimmage.findFirst({ where: { coachId: id }, select: { id: true } }) : null,
  ]);
  return { game: isCoach ? !!(posted || scrimmage) : !!(joined || hosted), tournament: !!(entered || ran) };
}

const hello = () => {
  const hour = pacificHour();
  return hour < 4 ? 'Evening' : hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
};

/** Where members land, however they get here. next.config.js sends them on from the front page. */
export default async function MemberHome() {
  // Their cookie is still here but the account isn't, so signing in would go nowhere. The front page can help them.
  if (!(await getSession())?.user && (await cookies()).getAll().some((c) => c.name.endsWith('next-auth.session-token'))) redirect('/about');
  const user = await requireUser('/home');
  const isCoach = user.role === 'COACH';
  const verified = !!user.emailVerified;
  const sees = seesPlayers({ user });
  // For a parent, everything here is about the child they have open.
  const child = user.children?.find((c) => c.id === user.id)?.name;
  const [coach, player, alert, fixtures, conversations, play, did] = await Promise.all([
    isCoach ? getOwnCoach(user.id) : null,
    isCoach ? null : getOwnPlayer(user.id),
    isCoach ? null : getAlert(user.id),
    listFixtures(user, child),
    listConversations(user),
    getPlay(user.id),
    whatTheyDid(user.id, isCoach),
  ]);
  const profile = coach ?? player;
  const region = regionByName(profile?.region);
  const firstName = profile?.firstName?.trim();
  const wall = await getWall({ viewer: user, sees, region: region?.name, player, skip: new Set(fixtures.map((f) => f.id)) });

  const missing = missingFrom(coach, player);
  const parts = isCoach ? 5 : 7;
  // Unread first, otherwise newest first as they came.
  const inbox = [...conversations].sort((a, b) => Number(isUnread(b, user.id)) - Number(isUnread(a, user.id)));
  const unread = inbox.filter((c) => isUnread(c, user.id));
  const writer = unread[0]?.participants.find((p) => p.userId !== user.id)?.user;

  const next = fixtures.find((f) => f.at && !f.cancelled);
  const later = fixtures.filter((f) => f !== next);
  const done: Done = {
    ...did,
    profile: !!profile && !missing.length,
    region: region ? { name: region.name, photo: regionPhoto(region.slug) ?? 'field' } : null,
  };
  const first = isCoach ? { href: '/posts/create', label: 'Post an open spot' } : { href: '/pickup/create', label: 'Post a pickup game' };

  return (
    // Starts over when a parent opens another child, or when the page loads again with what was saved.
    <PlayProvider key={[user.id, play.goals, play.saves].join()} start={play}>
      <Kickoff
        hello={child ? `${child}’s turn` : firstName ? `${hello()}, ${firstName}` : `${hello()}!`}
        name={child ?? firstName ?? 'You'}
        stripe={region?.kit.body ?? '#1A56DB'}
        above={user.children && <ChildSwitch kids={user.children} current={user.id} />}
      />

      <div className="page relative z-30 -mt-6 grid gap-3 sm:-mt-10 sm:grid-cols-2 sm:gap-4 lg:-mt-14 lg:grid-cols-[1.35fr_1fr_1fr]">
        <div className="sm:max-lg:col-span-2">
          {next?.at ? (
            <Ticket fixture={next} at={next.at} />
          ) : (
            <BlankTicket
              line={
                isCoach
                  ? 'Tryouts, scrimmages and tournaments you post or join show up here.'
                  : `Pickup games and tournaments ${child ? `you join for ${child}` : 'you join'} show up here.`
              }
              action={verified ? first : { href: '/pickup', label: 'See pickup games' }}
            />
          )}
        </div>
        <Streak />
        {unread.length > 0 && writer ? (
          <UnreadTile count={unread.length} from={memberName(writer)} />
        ) : verified && profile && !profile.isPublic ? (
          <ProfileTile done={parts - missing.length} of={parts} line={`It’s hidden, so nobody can find ${child ?? 'you'}.`} action="Show it" />
        ) : verified && missing.length > 0 ? (
          <ProfileTile
            done={parts - missing.length}
            of={parts}
            line={`${isCoach ? 'Players' : 'Coaches'} look here before they write.`}
            action={`Add ${child ? `${child}’s` : 'your'} ${missing[0]}`}
          />
        ) : (
          <StickerTile done={done} isCoach={isCoach} />
        )}
      </div>

      <div className="page space-y-12 pb-14 pt-8 sm:space-y-16 sm:pb-20 sm:pt-12">
        {(!verified || !sees) && (
          <div>
            {verified ? <WaitingNotice /> : <VerifyNotice>Verify your email to fill in your profile, appear in the directory and send messages.</VerifyNotice>}
          </div>
        )}

        {isCoach && verified && <Players region={region?.name} sees={sees} />}

        <section>
          <Posters
            wall={wall}
            own={
              isCoach
                ? { href: '/posts/create', title: 'Need a player?', line: 'Post a tryout or a guest spot.' }
                : { href: '/pickup/create', title: 'Start your own', line: 'Post a pickup game and see who’s in.' }
            }
          />
        </section>

        {(later.length > 0 || inbox.length > 0 || (!isCoach && verified)) && (
          <div className="grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-2 lg:[&>:only-child]:col-span-2">
            {later.length > 0 && (
              <Section title={next ? 'After that' : 'Your games'} more={{ href: '/profile/posts', label: 'See all' }}>
                <ul className={`${POST_LIST} ${SHORT}`}>
                  {later.slice(0, 3).map((fixture) => (
                    <li key={fixture.id}>
                      <FixtureRow fixture={fixture} />
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {inbox.length > 0 && (
              <Section title="Messages" more={{ href: '/profile/messages', label: 'See all' }}>
                <ConversationList conversations={inbox.slice(0, 3)} userId={user.id} className={SHORT} />
              </Section>
            )}
            {!isCoach && verified && (
              <TryoutAlerts
                wide={!later.length && !inbox.length}
                // Starts over when a parent opens another child, or once it's saved.
                key={[user.id, alert?.ageGroup, alert?.gender, alert?.region].join()}
                saved={alert}
                start={{ ageGroup: player?.ageGroup ?? '', gender: player?.gender ?? '', region: region?.name ?? '' }}
                email={user.email}
                season={currentSeason() + 1}
              />
            )}
          </div>
        )}
      </div>

      <Album done={done} isCoach={isCoach} />
      <NewSticker done={done} isCoach={isCoach} />
    </PlayProvider>
  );
}
