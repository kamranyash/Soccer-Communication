import 'server-only';
import { isOn, ownScrimmageState, headcount } from '@/components/game-cards';
import { formatTime, isPast, joinParts, scrimmageTitle, timeRange } from './format';
import { listOwnGames, listOwnScrimmages } from './games';
import { listMyPosts } from './queries';
import { dayOf, daysLabel, today } from './tournament-dates';
import { listOwnTournaments } from './tournaments';

/** Something on a member's calendar, whichever part of the site it came from. */
export type Fixture = {
  id: string;
  href: string;
  /** Null when the teams haven't settled on a day. */
  at: Date | null;
  onNow: boolean;
  cancelled: boolean;
  title: string;
  line: string;
  time: string;
  place: string;
  /** Where it stands, unless there's nothing to add. */
  state?: string;
  /** Somebody is waiting for an answer, or there's a spot left to fill. */
  open: boolean;
};

/**
 * Everything someone hosts, joined, posted or was asked about, soonest first and undated last.
 * `child` is what to call them when it's their parent reading.
 */
export async function listFixtures({ id, role }: { id: string; role: string }, child?: string): Promise<Fixture[]> {
  const isCoach = role === 'COACH';
  const [games, tournaments, scrimmages, posts] = await Promise.all([
    listOwnGames(id),
    listOwnTournaments(id),
    isCoach ? listOwnScrimmages(id) : [],
    isCoach ? listMyPosts(id) : [],
  ]);
  const day = today();

  const all: Fixture[] = [
    ...games.map((g) => ({
      id: g.id,
      href: `/pickup/${g.id}`,
      at: g.startsAt,
      onNow: isOn(g),
      cancelled: !!g.cancelledAt,
      title: `Pickup at ${g.place}`,
      line: `${g.ages}, ${g.level.toLowerCase()}`,
      time: isOn(g) ? `Until ${formatTime(g.endsAt)}` : timeRange(g.startsAt, g.endsAt),
      place: joinParts(g.city, g.region).join(', '),
      state: g.cancelledAt ? 'Cancelled' : g.hostId === id ? `Your game, ${headcount(g).toLowerCase()}` : child ? `${child} is in` : 'You’re in',
      open: !g.cancelledAt && g.hostId === id && !!g.needed && g._count.going < g.needed,
    })),
    ...tournaments.map((t) => ({
      id: t.id,
      href: `/tournaments/${t.id}`,
      at: dayOf(t.starts),
      onNow: t.starts < day,
      cancelled: false,
      title: t.name,
      line: 'Tournament',
      time: daysLabel(t.starts, t.ends),
      place: t.place ?? t.region,
      state: t.coachId === id ? 'You posted it' : isCoach ? 'Your team is going' : `${child ?? 'You'} can guest play`,
      open: false,
    })),
    ...scrimmages.map((s) => {
      const { text, waiting } = ownScrimmageState(s, id);
      const other = s.coachId === id ? s.opponent : s.coach;
      return {
        id: s.id,
        href: `/scrimmages/${s.id}`,
        at: s.date,
        onNow: false,
        cancelled: false,
        title: `Scrimmage, ${scrimmageTitle(s)}`,
        line: other ? `${s.opponentId ? 'Against' : 'Posted by'} ${joinParts(other.club, other.teamName).join(', ') || 'a coach here'}` : 'Posted by you',
        time: s.date ? formatTime(s.date) : 'Flexible on the date',
        place: joinParts(s.place, s.region).join(', '),
        state: text,
        open: waiting,
      };
    }),
    ...posts
      .filter((p) => p.status === 'active' && p.date && !isPast(p.date))
      .map((p) => ({
        id: p.id,
        href: `/posts/${p.id}`,
        at: p.date,
        onNow: false,
        cancelled: false,
        title: p.title,
        line: p.type === 'GUEST_PLAYER' ? 'Guest spot you posted' : 'Tryout you posted',
        time: formatTime(p.date!),
        place: joinParts(p.location, p.region).join(', '),
        open: false,
      })),
  ];
  const when = (f: Fixture) => f.at?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return all.sort((a, b) => when(a) - when(b));
}
