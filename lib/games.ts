import 'server-only';
import { cache } from 'react';
import type { Prisma } from '@prisma/client';
import { prisma } from './db';
import { PAST_AFTER_MS } from './format';
import { coachCard, like, listed, paging, type Filters } from './queries';

const DAY = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Pickup games

/**
 * What anyone on the internet may see. Kids play in these, so the field, the
 * note, the host and who is going are only read for members `seesPlayers` lets through.
 */
const publicGame = {
  id: true,
  hostId: true,
  city: true,
  region: true,
  startsAt: true,
  endsAt: true,
  ages: true,
  level: true,
  needed: true,
  cancelledAt: true,
  _count: { select: { going: true } },
} satisfies Prisma.PickupGameSelect;

export type Game = Prisma.PickupGameGetPayload<{ select: typeof publicGame }> & {
  place?: string;
  /** The viewer said they're in. */
  joined: boolean;
};

/** Whether there is a pickup game to show yet. */
export const anyGames = async () =>
  !!(await prisma.pickupGame.findFirst({ where: { endsAt: { gt: new Date() }, cancelledAt: null }, select: { id: true } }));

export async function listGames(f: Filters, viewer: { id: string } | null): Promise<{ items: Game[]; total: number }> {
  const mine: Prisma.PickupGameWhereInput[] = viewer
    ? [{ hostId: viewer.id }, { going: { some: { userId: viewer.id } } }]
    : [];
  const where: Prisma.PickupGameWhereInput = {
    endsAt: { gt: new Date() },
    ...(f.region && { region: f.region }),
    ...(f.ageGroup && { ages: { in: [f.ageGroup, 'All ages'] } }),
    ...(f.level && { level: { in: [f.level, 'All levels'] } }),
    AND: [
      { OR: [{ cancelledAt: null }, ...mine] },
      // Matching on the field would reveal it, so members only.
      ...(f.search ? [{ OR: [{ city: like(f.search) }, ...(viewer ? [{ place: like(f.search) }] : [])] }] : []),
    ],
  };
  const [items, total] = await Promise.all([
    prisma.pickupGame.findMany({
      where,
      select: {
        ...publicGame,
        ...(viewer && { place: true, going: { where: { userId: viewer.id }, select: { userId: true } } }),
      },
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
      ...paging(f.page),
    }),
    prisma.pickupGame.count({ where }),
  ]);
  return {
    items: (items as (Game & { going?: unknown[] })[]).map(({ going, ...game }) => ({
      ...game,
      joined: !!going?.length,
    })),
    total,
  };
}

/** Games someone is hosting or in, soonest first. */
export async function listOwnGames(userId: string): Promise<Game[]> {
  const games = await prisma.pickupGame.findMany({
    where: { endsAt: { gt: new Date() }, OR: [{ hostId: userId }, { going: { some: { userId } } }] },
    select: { ...publicGame, place: true },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  });
  return games.map((game) => ({ ...game, joined: game.hostId !== userId }));
}

const person = {
  id: true,
  role: true,
  emailVerified: true,
  playerProfile: { select: { firstName: true, lastName: true, isPublic: true } },
  coachProfile: { select: { firstName: true, lastName: true, isPublic: true, club: true } },
} satisfies Prisma.UserSelect;

export type GamePerson = Prisma.UserGetPayload<{ select: typeof person }>;

export const getGame = cache((id: string) => prisma.pickupGame.findUnique({ where: { id }, select: publicGame }));

/** The rest of a game. Callers must check `seesPlayers` first. */
export const getGameForMember = (id: string) =>
  prisma.pickupGame.findUnique({
    where: { id },
    select: {
      place: true,
      note: true,
      host: { select: person },
      going: { select: { user: { select: person } }, orderBy: { createdAt: 'asc' } },
    },
  });

// ---------------------------------------------------------------------------
// Scrimmages

/** The exact field is left out: only verified coaches get it. */
const publicScrimmage = {
  id: true,
  coachId: true,
  ageGroup: true,
  gender: true,
  level: true,
  hasField: true,
  region: true,
  date: true,
  note: true,
  opponentId: true,
  createdAt: true,
  coach: { select: coachCard },
} satisfies Prisma.ScrimmageSelect;

export type ScrimmageCard = Prisma.ScrimmageGetPayload<{ select: typeof publicScrimmage }> & { place?: string | null };

/** Open until the game is over. One without a date comes off after a month. */
export const stillOn = () => ({
  OR: [
    { date: { gte: new Date(Date.now() - PAST_AFTER_MS) } },
    { date: null, createdAt: { gte: new Date(Date.now() - 30 * DAY) } },
  ],
});

const soonest = [
  { date: { sort: 'asc', nulls: 'last' } },
  { createdAt: 'desc' },
] satisfies Prisma.ScrimmageOrderByWithRelationInput[];

export async function listScrimmages(f: Filters, coachId: string | null) {
  const where: Prisma.ScrimmageWhereInput = {
    opponentId: null,
    coach: listed,
    // A coach's own, and ones they already asked for, are listed separately.
    ...(coachId && { coachId: { not: coachId }, asks: { none: { coachId } } }),
    ...(f.ageGroup && { ageGroup: f.ageGroup }),
    ...(f.gender && { gender: f.gender }),
    ...(f.level && { level: f.level }),
    ...(f.region && { region: f.region }),
    ...(f.field && { hasField: f.field === 'yes' }),
    AND: [stillOn()],
  };
  const [items, total] = await Promise.all([
    prisma.scrimmage.findMany({
      where,
      select: { ...publicScrimmage, place: !!coachId },
      orderBy: soonest,
      ...paging(f.page),
    }),
    prisma.scrimmage.count({ where }),
  ]);
  return { items: items as ScrimmageCard[], total };
}

/** What a coach posted, asked to play or is confirmed for. */
export const listOwnScrimmages = (coachId: string) =>
  prisma.scrimmage.findMany({
    where: {
      AND: [stillOn(), { OR: [{ coachId }, { opponentId: coachId }, { opponentId: null, asks: { some: { coachId } } }] }],
    },
    select: {
      ...publicScrimmage,
      place: true,
      opponent: { select: coachCard },
      _count: { select: { asks: true } },
    },
    orderBy: soonest,
  });

export type OwnScrimmage = Awaited<ReturnType<typeof listOwnScrimmages>>[number];

/** One scrimmage as this viewer may see it. Only the poster gets the list of teams that asked. */
export const getScrimmage = cache(async (id: string, viewerId: string | null, isCoach: boolean) => {
  const found = await prisma.scrimmage.findUnique({
    where: { id },
    select: {
      ...publicScrimmage,
      place: true,
      coach: { select: { ...coachCard, isPublic: true, user: { select: { emailVerified: true } } } },
      opponent: { select: coachCard },
      asks: { select: { coachId: true, coach: { select: coachCard } }, orderBy: { createdAt: 'asc' } },
    },
  });
  if (!found) return null;
  const isOwner = found.coachId === viewerId;
  const asked = found.asks.some((a) => a.coachId === viewerId);
  const isOpponent = !!viewerId && found.opponentId === viewerId;
  const involved = isOwner || asked || isOpponent;
  if (!involved && (!found.coach.isPublic || !found.coach.user.emailVerified)) return null;
  // Who a team is playing is between the two coaches.
  if (!involved && found.opponentId) return null;
  return {
    ...found,
    place: isCoach || involved ? found.place : null,
    opponent: isOwner || isOpponent ? found.opponent : null,
    asks: isOwner ? found.asks : [],
    isOwner,
    asked,
    isOpponent,
  };
});
