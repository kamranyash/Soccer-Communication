import 'server-only';
import { headcount, isOn } from '@/components/game-cards';
import { dateNote } from '@/components/cards';
import { formatDate, formatDay, formatMonth, formatTime, formatWeekday, joinParts } from './format';
import { listGames, type Game } from './games';
import { listingPath, listingTitle, nextSession, sessionDate } from './listings';
import { listSpots, type Spot } from './queries';
import { dayOf, whoFor } from './tournament-dates';
import { listTournaments, type TournamentCard } from './tournaments';

export type Kind = 'pickup' | 'tryout' | 'tournament';

/** One thing on the calendar, ready to show in the browser. */
export type OnItem = {
  id: string;
  kind: Kind;
  href: string;
  /** Replaces the weekday, as in "Week of" or "On now". */
  weekday: string;
  day: string;
  month: string;
  label: string;
  title: string;
  line: string;
  where: string;
};

const SHOWN = 6;

function tile(date: Date | null, note?: string) {
  return date
    ? { at: date.getTime(), weekday: note ?? formatWeekday(date), day: formatDate(date), month: formatMonth(date) }
    : { at: Infinity, weekday: 'Ask for', day: '?', month: 'the date' };
}

export function fromSpot(spot: Spot) {
  const kind = 'tryout' as const;
  if (spot.kind === 'listing') {
    const next = nextSession(spot);
    const date = sessionDate(next);
    return {
      ...tile(date, dateNote(spot)),
      kind,
      id: spot.id,
      href: listingPath(spot),
      label: 'Tryout',
      title: listingTitle(spot),
      line: spot.club,
      where: joinParts(next.start && formatTime(date), spot.region).join(', '),
    };
  }
  return {
    ...tile(spot.date),
    kind,
    id: spot.id,
    href: `/posts/${spot.id}`,
    label: spot.type === 'GUEST_PLAYER' ? 'Guest player needed' : 'Tryout',
    title: spot.title,
    line: spot.coach.club ?? '',
    where: joinParts(spot.date && formatTime(spot.date), spot.region).join(', '),
  };
}

export const fromGame = (g: Game) => ({
  ...tile(g.startsAt, isOn(g) ? 'On now' : undefined),
  kind: 'pickup' as const,
  id: g.id,
  href: `/pickup/${g.id}`,
  label: `Pickup, ${headcount(g).toLowerCase()}`,
  title: `Pickup in ${g.city}`,
  line: `${g.ages}, ${g.level.toLowerCase()}`,
  where: joinParts(formatTime(g.startsAt), g.region).join(', '),
});

export const fromTournament = (t: TournamentCard) => ({
  ...tile(dayOf(t.starts)),
  kind: 'tournament' as const,
  id: t.id,
  href: `/tournaments/${t.id}`,
  label: 'Tournament',
  title: t.name,
  line: whoFor(t) ?? '',
  where: joinParts(t.starts === t.ends ? null : `Until ${formatDay(dayOf(t.ends))}`, t.region).join(', '),
});

/** What's coming up of everything, and how much there is. */
export async function whatsOn() {
  const [spots, games, tournaments] = await Promise.all([listSpots({}, 500), listGames({}, null), listTournaments({})]);
  const lists = {
    pickup: games.items.slice(0, SHOWN).map(fromGame),
    tryout: spots.items.slice(0, SHOWN).map(fromSpot),
    tournament: tournaments.items.slice(0, SHOWN).map(fromTournament),
  };
  // Tryouts outnumber the rest by far, so the others get their places first.
  const others = [...lists.pickup.slice(0, 2), ...lists.tournament.slice(0, 2)];
  const all = [...others, ...lists.tryout.slice(0, SHOWN - others.length)].sort((a, b) => a.at - b.at);
  const bare = (items: (OnItem & { at: number })[]): OnItem[] => items.map(({ at: _at, ...item }) => item);
  return {
    items: { all: bare(all), pickup: bare(lists.pickup), tryout: bare(lists.tryout), tournament: bare(lists.tournament) },
    totals: { pickup: games.total, tryout: spots.total, tournament: tournaments.total },
    /** How many tryouts there are in each region, by its name. */
    tryoutsIn: Object.fromEntries(
      [...new Set(spots.items.map((s) => s.region))].map((name) => [name ?? '', spots.items.filter((s) => s.region === name).length])
    ) as Record<string, number>,
  };
}
