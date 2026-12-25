import 'server-only';
import { cache } from 'react';
import { Prisma } from '@prisma/client';
import { prisma } from './db';
import { APPROVAL } from './approval';
import { isPast, joinParts, scrimmageTitle } from './format';
import { stillOn } from './games';
import { LISTINGS, upcomingSessions } from './listings';
import { getTournament, listTournaments } from './tournaments';
import { lastDays } from './tally';
import { daysLabel, today } from './tournament-dates';

/** What /admin shows. Nothing here may return what a message says, or who it went to. */

/** Children are on their parent's account, so they aren't sign-ups of their own. They do count as players. */
const signedUp = { parentId: null };

export const GROUPS = {
  all: { label: 'Everyone', where: signedUp },
  players: { label: 'Players', where: { role: 'PLAYER' } },
  parents: { label: 'Parents', where: { role: 'PARENT' } },
  coaches: { label: 'Coaches', where: { role: 'COACH' } },
  // Admins count as approved.
  waiting: { label: 'Coaches waiting', where: { role: 'COACH', admin: null, coachProfile: { approvedAt: null } } },
  unverified: { label: 'Email not verified', where: { ...signedUp, emailVerified: null } },
  unfinished: { label: 'Didn’t finish', where: { role: 'VISITOR' } },
} satisfies Record<string, { label: string; where: Prisma.UserWhereInput }>;

export type Group = keyof typeof GROUPS;
export const GROUP_NAMES = Object.keys(GROUPS) as Group[];

export const SORTS = {
  newest: { label: 'Newest first', by: { createdAt: 'desc' } },
  oldest: { label: 'Oldest first', by: { createdAt: 'asc' } },
  seen: { label: 'Last here', by: { lastSeenAt: { sort: 'desc', nulls: 'last' } } },
  email: { label: 'Email, A to Z', by: { email: 'asc' } },
} satisfies Record<string, { label: string; by: Prisma.UserOrderByWithRelationInput }>;

export type Sort = keyof typeof SORTS;
export const SORT_NAMES = Object.keys(SORTS) as Sort[];

/** Reads a choice out of the address, or goes with the first one. */
export const pick = <T extends string>(names: readonly T[], value: unknown): T => names.find((n) => n === value) ?? names[0];

/** Every word has to be somewhere in their address, name, club, team or region, or in a parent's or child's. */
const matching = (search: string): Prisma.UserWhereInput => ({
  AND: search.split(/\s+/).filter(Boolean).map((word) => {
    const has = { contains: word, mode: 'insensitive' as const };
    return {
      OR: [
        { email: has },
        { parent: { email: has } },
        ...['firstName', 'lastName', 'team', 'region'].flatMap((field) => [
          { playerProfile: { [field]: has } },
          { children: { some: { playerProfile: { [field]: has } } } },
        ]),
        ...['firstName', 'lastName', 'club', 'teamName', 'region'].map((field) => ({ coachProfile: { [field]: has } })),
      ],
    };
  }),
});

const face = { photoUrl: true, firstName: true, lastName: true, region: true, isPublic: true };

/** Whose child someone is, and who their own children are. */
const family = {
  parent: { select: { id: true, email: true } },
  children: {
    select: { id: true, playerProfile: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: 'asc' },
  },
} satisfies Prisma.UserSelect;

const row = {
  id: true,
  ...family,
  email: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  lastSeenAt: true,
  admin: APPROVAL.admin,
  playerProfile: { select: { ...face, ageGroup: true, position: true } },
  coachProfile: { select: { ...face, club: true, teamName: true, approvedAt: true, _count: { select: { posts: true, scrimmages: true } } } },
  _count: { select: { sentMessages: true, hostedGames: true, tournaments: true } },
} satisfies Prisma.UserSelect;

export type UserRow = Prisma.UserGetPayload<{ select: typeof row }>;

export const postCount = (u: Pick<UserRow, 'coachProfile' | '_count'>) =>
  (u.coachProfile?._count.posts ?? 0) + (u.coachProfile?._count.scrimmages ?? 0) + u._count.hostedGames + u._count.tournaments;

export const USERS_PER_PAGE = 25;

export async function listUsers({ group, search, sort, page }: { group: Group; search: string; sort: Sort; page: number }) {
  const where: Prisma.UserWhereInput = { AND: [GROUPS[group].where, matching(search)] };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: row,
      orderBy: [SORTS[sort].by, { createdAt: 'desc' }, { id: 'desc' }],
      take: USERS_PER_PAGE,
      skip: (page - 1) * USERS_PER_PAGE,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total };
}

export const newestUsers = (take: number) =>
  prisma.user.findMany({ where: signedUp, select: row, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take });

export const countGroups = async () =>
  Object.fromEntries(
    await Promise.all(GROUP_NAMES.map(async (g) => [g, await prisma.user.count({ where: GROUPS[g].where })] as const))
  ) as Record<Group, number>;

/** Coaches the owner still has to look at. Whoever has waited longest comes first. */
export const waitingCoaches = (take: number) =>
  prisma.user.findMany({ where: GROUPS.waiting.where, select: row, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take });

// ---------------------------------------------------------------------------
// Reports

export const REPORTS_PER_PAGE = 25;

export const countReports = async () => {
  const [open, handled] = await Promise.all(['pending', 'handled'].map((status) => prisma.report.count({ where: { status } })));
  return { open, handled };
};

/** What members told us about each other, newest first. Never the messages themselves. */
export async function listReports({ status, about, page = 1 }: { status?: 'pending' | 'handled'; about?: string; page?: number }) {
  const reports = await prisma.report.findMany({
    where: { status, targetId: about },
    select: { id: true, reason: true, status: true, targetId: true, targetType: true, conversationId: true, createdAt: true, reporter: { select: poster } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: REPORTS_PER_PAGE,
    skip: (page - 1) * REPORTS_PER_PAGE,
  });
  const people = await prisma.user.findMany({ where: { id: { in: reports.map((r) => r.targetId) } }, select: poster });
  return reports.map(({ reason, targetId, ...report }) => {
    const [why, ...words] = reason.split('\n');
    // Null once that account is deleted.
    return { ...report, why, details: words.join('\n'), target: people.find((p) => p.id === targetId) ?? null };
  });
}

export type Reported = Awaited<ReturnType<typeof listReports>>[number];

// ---------------------------------------------------------------------------
// Overview

const DAY_MS = 24 * 60 * 60 * 1000;
const ago = (days: number) => new Date(Date.now() - days * DAY_MS);
const pacificDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' });

function perDay(days: string[], rows: { createdAt: Date }[]) {
  const counts = new Map<string, number>();
  for (const { createdAt } of rows) {
    const day = pacificDay.format(createdAt);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return days.map((day) => ({ day, value: counts.get(day) ?? 0 }));
}

/** Sign-ups, visits, posts and messages on each of the last so many days, which start at midnight in California. */
export async function countDays(length: number) {
  const days = lastDays(length);
  // A day extra, because of the time zone.
  const recent = { where: { createdAt: { gte: ago(length + 1) } }, select: { createdAt: true } };
  const [users, messages, posts, scrimmages, games, tournaments, visits] = await Promise.all([
    prisma.user.findMany({ ...recent, select: { createdAt: true, role: true, parentId: true } }),
    prisma.message.findMany(recent),
    prisma.post.findMany(recent),
    prisma.scrimmage.findMany(recent),
    prisma.pickupGame.findMany(recent),
    prisma.tournament.findMany(recent),
    prisma.tally.groupBy({ by: ['day'], where: { kind: 'from', day: { gte: days[0] } }, _sum: { count: true } }),
  ]);
  const signups = users.filter((u) => !u.parentId);
  const newThisWeek = (role?: string) =>
    perDay(days.slice(-7), role ? users.filter((u) => u.role === role) : signups).reduce((sum, d) => sum + d.value, 0);
  return {
    week: { all: newThisWeek(), players: newThisWeek('PLAYER'), parents: newThisWeek('PARENT'), coaches: newThisWeek('COACH') },
    signups: perDay(days, signups),
    visits: days.map((day) => ({ day, value: visits.find((v) => v.day === day)?._sum.count ?? 0 })),
    posts: perDay(days, [...posts, ...scrimmages, ...games, ...tournaments]),
    messages: perDay(days, messages),
  };
}

/** Members who opened the site while signed in. The owner looking at this page doesn't count. */
export async function countActive() {
  const since = (days: number) => prisma.user.count({ where: { lastSeenAt: { gte: ago(days) }, admin: null } });
  const [day, week, month] = await Promise.all([since(1), since(7), since(30)]);
  return { day, week, month };
}

/** What someone who opens the site today finds on it. */
export async function countListed() {
  const now = new Date();
  const shown = { emailVerified: { not: null } };
  const [posts, games, scrimmages, tournaments] = await Promise.all([
    prisma.post.findMany({ where: { status: 'active', coach: { isPublic: true, user: shown } }, select: { date: true } }),
    prisma.pickupGame.count({ where: { endsAt: { gt: now }, cancelledAt: null } }),
    prisma.scrimmage.count({ where: { AND: [stillOn(), { opponentId: null }] } }),
    listTournaments({}),
  ]);
  return [
    { label: 'Club tryouts we found', value: LISTINGS.filter((l) => upcomingSessions(l).length > 0).length, href: '/posts' },
    { label: 'Tryouts and guest spots from coaches', value: posts.filter((p) => !isPast(p.date)).length, href: '/posts' },
    { label: 'Tournaments', value: tournaments.total, href: '/tournaments' },
    { label: 'Pickup games', value: games, href: '/pickup' },
    { label: 'Open scrimmages', value: scrimmages, href: '/scrimmages' },
  ];
}

// ---------------------------------------------------------------------------
// Everything members posted

export const KINDS = {
  all: { label: 'Everything', one: '' },
  tryout: { label: 'Tryouts', one: 'Tryout' },
  guest: { label: 'Guest spots', one: 'Guest spot' },
  pickup: { label: 'Pickup games', one: 'Pickup game' },
  scrimmage: { label: 'Scrimmages', one: 'Scrimmage' },
  tournament: { label: 'Tournaments', one: 'Tournament' },
} as const;

export type Kind = keyof typeof KINDS;
export const KIND_NAMES = Object.keys(KINDS) as Kind[];

const poster = {
  id: true,
  ...family,
  email: true,
  emailVerified: true,
  playerProfile: { select: { firstName: true, lastName: true } },
  coachProfile: { select: { firstName: true, lastName: true, isPublic: true } },
} satisfies Prisma.UserSelect;

export type Posted = {
  id: string;
  kind: Exclude<Kind, 'all'>;
  title: string;
  href: string;
  by: Prisma.UserGetPayload<{ select: typeof poster }>;
  region: string | null;
  /** A time, or words when there isn't one. */
  when: Date | string;
  /** Why nobody can find it, if they can't. */
  state: string | null;
  answers: string | null;
  createdAt: Date;
};

const many = (n: number, one: string, more: string) => (n ? `${n} ${n === 1 ? one : more}` : null);

/** Newest first. With a member's id, only theirs. */
export async function listPosted(userId?: string): Promise<Posted[]> {
  const take = 500; // of each kind
  const orderBy = { createdAt: 'desc' as const };
  const [posts, games, scrimmages, tournaments] = await Promise.all([
    prisma.post.findMany({
      where: { coachUserId: userId },
      select: { id: true, type: true, title: true, date: true, region: true, status: true, createdAt: true, coach: { select: { user: { select: poster } } } },
      orderBy,
      take,
    }),
    prisma.pickupGame.findMany({
      where: { hostId: userId },
      select: { id: true, place: true, city: true, region: true, startsAt: true, endsAt: true, cancelledAt: true, createdAt: true, host: { select: poster }, _count: { select: { going: true } } },
      orderBy,
      take,
    }),
    prisma.scrimmage.findMany({
      where: { coachId: userId },
      select: { id: true, ageGroup: true, gender: true, level: true, region: true, date: true, opponentId: true, createdAt: true, coach: { select: { user: { select: poster } } }, _count: { select: { asks: true } } },
      orderBy,
      take,
    }),
    prisma.tournament.findMany({
      where: { coachId: userId },
      select: { id: true, name: true, region: true, starts: true, ends: true, createdAt: true, coach: { select: poster } },
      orderBy,
      take,
    }),
  ]);
  const entries = await prisma.tournamentEntry.groupBy({
    by: ['tournamentId'],
    where: { tournamentId: { in: tournaments.map((t) => t.id) } },
    _count: true,
  });
  // The site leaves out what these coaches post.
  const kept = (by: Posted['by']) => (!by.emailVerified ? 'Email not verified' : by.coachProfile?.isPublic === false ? 'Profile hidden' : null);

  const all: Posted[] = [
    ...posts.map((p) => ({
      id: p.id,
      kind: p.type === 'TRYOUT' ? ('tryout' as const) : ('guest' as const),
      title: p.title,
      href: `/posts/${p.id}`,
      by: p.coach.user,
      region: p.region,
      when: p.date ?? 'No date',
      state: isPast(p.date) ? 'Over' : p.status !== 'active' ? 'Hidden' : kept(p.coach.user),
      answers: null, // They come as messages
      createdAt: p.createdAt,
    })),
    ...games.map((g) => ({
      id: g.id,
      kind: 'pickup' as const,
      title: joinParts(g.place, g.city).join(', '),
      href: `/pickup/${g.id}`,
      by: g.host,
      region: g.region,
      when: g.startsAt,
      state: g.cancelledAt ? 'Cancelled' : g.endsAt < new Date() ? 'Over' : null,
      answers: many(g._count.going, 'player in', 'players in'),
      createdAt: g.createdAt,
    })),
    ...scrimmages.map((s) => ({
      id: s.id,
      kind: 'scrimmage' as const,
      title: scrimmageTitle(s),
      href: `/scrimmages/${s.id}`,
      by: s.coach.user,
      region: s.region,
      when: s.date ?? 'Flexible',
      state: isPast(s.date) ? 'Over' : s.opponentId ? 'Opponent found' : null,
      answers: many(s._count.asks, 'coach asked', 'coaches asked'),
      createdAt: s.createdAt,
    })),
    ...tournaments.map((t) => ({
      id: t.id,
      kind: 'tournament' as const,
      title: t.name,
      href: `/tournaments/${t.id}`,
      by: t.coach,
      region: t.region,
      when: daysLabel(t.starts, t.ends),
      state: t.ends < today() ? 'Over' : kept(t.coach),
      answers: many(entries.find((e) => e.tournamentId === t.id)?._count ?? 0, 'going', 'going'),
      createdAt: t.createdAt,
    })),
  ];
  return all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ---------------------------------------------------------------------------
// One person

const profile = { ...face, level: true, contactEmail: true, contactPhone: true, bio: true, updatedAt: true };
const media = { select: { id: true, type: true, url: true, caption: true }, orderBy: { createdAt: 'desc' as const } };

export const getMember = cache(async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...row,
      parent: { select: { id: true, email: true, lastSeenAt: true, createdAt: true, accounts: { where: { provider: 'google' }, select: { id: true } } } },
      tryoutAlert: { select: { ageGroup: true, gender: true, region: true } },
      accounts: { where: { provider: 'google' }, select: { id: true } },
      playerProfile: { select: { ...profile, team: true, position: true, ageGroup: true, gender: true, media } },
      coachProfile: { select: { ...profile, club: true, teamName: true, record: true, approvedAt: true, media, _count: { select: { posts: true, scrimmages: true } } } },
      joinedGames: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: { createdAt: true, game: { select: { id: true, place: true, city: true, startsAt: true } } },
      },
      tournamentEntries: { orderBy: { createdAt: 'desc' }, take: 50, select: { tournamentId: true, createdAt: true } },
      _count: { select: { sentMessages: true, hostedGames: true, tournaments: true, conversations: true } },
    },
  });
  if (!user) return null;
  const [posted, asks, tournaments] = await Promise.all([
    listPosted(id),
    prisma.scrimmageAsk.findMany({
      where: { coachId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: { createdAt: true, scrimmage: { select: { id: true, ageGroup: true, gender: true, level: true, date: true } } },
    }),
    Promise.all(user.tournamentEntries.map(async (e) => ({ ...e, tournament: await getTournament(e.tournamentId, id) }))),
  ]);
  const joined = [
    ...user.joinedGames.map(({ createdAt, game }) => ({
      createdAt,
      kind: 'Pickup game',
      title: joinParts(game.place, game.city).join(', '),
      href: `/pickup/${game.id}`,
      when: game.startsAt as Date | string,
    })),
    ...asks.map(({ createdAt, scrimmage }) => ({
      createdAt,
      kind: 'Asked to scrimmage',
      title: scrimmageTitle(scrimmage),
      href: `/scrimmages/${scrimmage.id}`,
      when: (scrimmage.date ?? 'Flexible') as Date | string,
    })),
    ...tournaments.flatMap(({ createdAt, tournament: t }) =>
      t ? [{ createdAt, kind: 'Tournament', title: t.name, href: `/tournaments/${t.id}`, when: daysLabel(t.starts, t.ends) as Date | string }] : []
    ),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return { user, posted, joined };
});

export type Member = NonNullable<Awaited<ReturnType<typeof getMember>>>;
