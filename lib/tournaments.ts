import 'server-only';
import type { Prisma } from '@prisma/client';
import data from '@/data/tournaments.json';
import { prisma } from './db';
import { joinParts } from './format';
import { TRYOUT_AGES } from './options';
import { coachCard, listed, paging, type Filters } from './queries';
import { today } from './tournament-dates';

/**
 * Tournaments found on their hosts' own websites, in data/tournaments.json.
 * Run `node scripts/check-tournaments.mjs` after any change to it.
 */
export type FoundTournament = {
  id: string;
  name: string;
  host: string;
  /** YYYY-MM-DD, like the other days. */
  starts: string;
  ends: string;
  /** null where the host's page doesn't say. */
  ages: string[] | null;
  gender: string | null;
  region: string;
  city: string | null;
  place: string | null;
  fee: string | null;
  deadline: string | null;
  /** The day sign-ups opened, or the first day we saw them open. Left out while they're closed or we can't tell. */
  openSince?: string;
  note: string | null;
  aysoOnly?: true;
  /** The host's page that shows the dates. */
  url: string;
  checkedOn: string;
};

const FOUND = data as FoundTournament[];

export type Tournament = Omit<FoundTournament, 'city' | 'url' | 'checkedOn' | 'host'> & {
  host: string | null;
  url: string | null;
  /** Only on ones we found. */
  checkedOn?: string;
  /** Only on ones a coach posted. */
  coachId?: string;
};

const fromFound = ({ city, place, ...t }: FoundTournament): Tournament => ({
  ...t,
  place: joinParts(place, city).join(', ') || null,
});

const posted = { coach: { select: { coachProfile: { select: { club: true } } } } } satisfies Prisma.TournamentInclude;

const agesBetween = (youngest: string, oldest: string) =>
  TRYOUT_AGES.slice(TRYOUT_AGES.indexOf(youngest), TRYOUT_AGES.indexOf(oldest) + 1);

const fromPost = (t: Prisma.TournamentGetPayload<{ include: typeof posted }>): Tournament => ({
  id: t.id,
  name: t.name,
  host: t.coach.coachProfile?.club ?? null,
  starts: t.starts,
  ends: t.ends,
  ages: agesBetween(t.youngest, t.oldest),
  gender: t.gender,
  region: t.region,
  place: t.place,
  fee: t.fee,
  deadline: t.deadline,
  note: t.note,
  url: t.url,
  coachId: t.coachId,
});

/** Posts from coaches who are hidden or not verified stay off the site, like their tryouts. */
const fromListedCoach = { coach: { emailVerified: { not: null }, coachProfile: { isPublic: true } } } satisfies Prisma.TournamentWhereInput;

const bySoonest = (a: Tournament, b: Tournament) => a.starts.localeCompare(b.starts) || a.name.localeCompare(b.name);

async function upcoming(): Promise<Tournament[]> {
  const day = today();
  const posts = await prisma.tournament.findMany({ where: { ends: { gte: day }, ...fromListedCoach }, include: posted });
  return [...FOUND.filter((t) => t.ends >= day).map(fromFound), ...posts.map(fromPost)].sort(bySoonest);
}

export type TournamentCard = Tournament & { teams: number; players: number };

/** How many teams and players have said they're going to each. */
async function withCounts(items: Tournament[]): Promise<TournamentCard[]> {
  const entries = await prisma.tournamentEntry.findMany({
    where: { tournamentId: { in: items.map((t) => t.id) }, user: { OR: [{ coachProfile: listed }, { playerProfile: listed }] } },
    select: { tournamentId: true, user: { select: { role: true } } },
  });
  const count = (id: string, role: string) => entries.filter((e) => e.tournamentId === id && e.user.role === role).length;
  return items.map((t) => ({ ...t, teams: count(t.id, 'COACH'), players: count(t.id, 'PLAYER') }));
}

export async function listTournaments(f: Filters): Promise<{ items: TournamentCard[]; total: number }> {
  const words = f.search?.toLowerCase().split(/\s+/) ?? [];
  const all = (await upcoming()).filter((t) => {
    if (f.region && t.region !== f.region) return false;
    // Where the host hasn't said who it's for, it might fit, so it stays.
    if (f.ageGroup && t.ages && !t.ages.includes(f.ageGroup)) return false;
    if (f.gender && t.gender && !t.gender.toLowerCase().includes(f.gender.toLowerCase())) return false;
    const text = joinParts(t.name, t.host, t.place, t.region).join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const { skip, take } = paging(f.page);
  return { items: await withCounts(all.slice(skip, skip + take)), total: all.length };
}

/** Everything coming up in one region, soonest first. */
export const listTournamentsIn = async (region: string) => withCounts((await upcoming()).filter((t) => t.region === region));

/** One tournament. A coach can still open their own when it's off the list. */
export async function getTournament(id: string, viewerId?: string): Promise<Tournament | null> {
  const found = FOUND.find((t) => t.id === id);
  if (found) return fromFound(found);
  const post = await prisma.tournament.findFirst({
    where: { id, OR: [fromListedCoach, ...(viewerId ? [{ coachId: viewerId }] : [])] },
    include: posted,
  });
  return post && fromPost(post);
}

/** Who's going. Callers decide who may see it: players are only for approved coaches. */
export async function whoIsGoing(tournamentId: string) {
  const entries = await prisma.tournamentEntry.findMany({
    where: { tournamentId },
    orderBy: { createdAt: 'asc' },
    select: {
      userId: true,
      user: {
        select: {
          coachProfile: { where: listed, select: coachCard },
          playerProfile: {
            where: listed,
            select: { userId: true, firstName: true, lastName: true, photoUrl: true, position: true, ageGroup: true, level: true, region: true },
          },
        },
      },
    },
  });
  return {
    ids: entries.map((e) => e.userId),
    teams: entries.flatMap((e) => e.user.coachProfile ?? []),
    players: entries.flatMap((e) => e.user.playerProfile ?? []),
  };
}

/** What someone posted or said they're going to, for their profile. */
export async function listOwnTournaments(userId: string) {
  const day = today();
  const [mine, entries] = await Promise.all([
    prisma.tournament.findMany({ where: { coachId: userId, ends: { gte: day } }, include: posted }),
    prisma.tournamentEntry.findMany({ where: { userId }, select: { tournamentId: true } }),
  ]);
  const going = new Set(entries.map((e) => e.tournamentId));
  const all = [...mine.map(fromPost), ...(await upcoming()).filter((t) => going.has(t.id) && t.coachId !== userId)];
  return withCounts(all.sort(bySoonest));
}

export const listIndexableTournaments = upcoming;
export const tournamentExists = async (id: string) => (await upcoming()).some((t) => t.id === id);
