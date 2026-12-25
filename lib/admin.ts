import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cache } from 'react';
import { notFound, redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import { prisma } from './db';
import { getSession } from './session';
import { lastDays } from './tally';

/**
 * The owner's email address, mixed with the key of their private /numbers link. The code is public,
 * so the address isn't in it, and without the key this can't be used to check a guess.
 *
 * Opening that link while signed in with that address makes the account an admin, once and for good.
 * The link alone does nothing for anyone else, and neither does the address.
 */
const OWNER = '6400554e67e176913f7d5e896f38ade0bf47cb0591718b985bc5b9a2ead02c63';

export async function unlockAdmin(key: string): Promise<boolean> {
  const id = (await getSession())?.user?.id;
  if (!id) return false;
  const user = await prisma.user.findUnique({ where: { id }, select: { email: true, emailVerified: true } });
  if (!user?.emailVerified) return false;
  const proof = createHmac('sha256', key).update(user.email.toLowerCase()).digest();
  if (!timingSafeEqual(proof, Buffer.from(OWNER, 'hex'))) return false;
  await prisma.admin.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
  return true;
}

/** Asks the database every time, so it never goes by what an old sign-in says. */
export const isAdmin = cache(async () => {
  const id = (await getSession())?.user?.id;
  if (!id) return false;
  return !!(await prisma.admin.findFirst({ where: { userId: id, user: { emailVerified: { not: null } } }, select: { userId: true } }));
});

/** Every admin page starts with this. Anyone else signed in gets "page not found". */
export async function requireAdmin(returnTo: string) {
  if (await isAdmin()) return;
  if (!(await getSession())?.user) redirect(`/auth/signin?next=${encodeURIComponent(returnTo)}`);
  notFound();
}

// ---------------------------------------------------------------------------

export const GROUPS = {
  all: { label: 'Everyone', where: {} },
  players: { label: 'Players', where: { role: 'PLAYER' } },
  coaches: { label: 'Coaches', where: { role: 'COACH' } },
  unverified: { label: 'Email not verified', where: { emailVerified: null } },
  unfinished: { label: 'Didn’t finish', where: { role: 'VISITOR' } },
} satisfies Record<string, { label: string; where: Prisma.UserWhereInput }>;

export type Group = keyof typeof GROUPS;
const GROUP_NAMES = Object.keys(GROUPS) as Group[];

export const readGroup = (value: unknown): Group => GROUP_NAMES.find((g) => g === value) ?? 'all';

/** Every word has to be somewhere in their address, name, club or team. */
const matching = (search: string): Prisma.UserWhereInput => ({
  AND: search.split(/\s+/).filter(Boolean).map((word) => {
    const has = { contains: word, mode: 'insensitive' as const };
    return {
      OR: [
        { email: has },
        ...['firstName', 'lastName', 'team', 'region'].map((field) => ({ playerProfile: { [field]: has } })),
        ...['firstName', 'lastName', 'club', 'teamName', 'region'].map((field) => ({ coachProfile: { [field]: has } })),
      ],
    };
  }),
});

const profile = {
  photoUrl: true,
  firstName: true,
  lastName: true,
  level: true,
  region: true,
  contactEmail: true,
  contactPhone: true,
  bio: true,
  isPublic: true,
};

// Counts what people did, never what they wrote to each other.
const signup = {
  id: true,
  email: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  accounts: { where: { provider: 'google' }, select: { id: true } },
  playerProfile: { select: { ...profile, team: true, position: true, ageGroup: true } },
  coachProfile: { select: { ...profile, club: true, teamName: true, record: true, _count: { select: { posts: true, scrimmages: true } } } },
  _count: { select: { sentMessages: true, hostedGames: true, joinedGames: true, tournaments: true, tournamentEntries: true } },
} satisfies Prisma.UserSelect;

export type Signup = Prisma.UserGetPayload<{ select: typeof signup }>;

export const SIGNUPS_PER_PAGE = 25;

export async function listSignups({ group, search, page }: { group: Group; search: string; page: number }) {
  const where: Prisma.UserWhereInput = { AND: [GROUPS[group].where, matching(search)] };
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: signup,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: SIGNUPS_PER_PAGE,
      skip: (page - 1) * SIGNUPS_PER_PAGE,
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total };
}

const pacificDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' });

export async function countSignups(length: number) {
  const days = lastDays(length);
  const [groups, recent] = await Promise.all([
    Promise.all(GROUP_NAMES.map((g) => prisma.user.count({ where: GROUPS[g].where }))),
    prisma.user.findMany({
      // A day extra, because these days start at midnight in California.
      where: { createdAt: { gte: new Date(Date.now() - (length + 1) * 24 * 60 * 60 * 1000) } },
      select: { createdAt: true },
    }),
  ]);
  const perDay = new Map<string, number>();
  for (const { createdAt } of recent) {
    const day = pacificDay.format(createdAt);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const byDay = days.map((day) => ({ day, value: perDay.get(day) ?? 0 }));
  return {
    groups: Object.fromEntries(GROUP_NAMES.map((g, i) => [g, groups[i]])) as Record<Group, number>,
    byDay,
    week: byDay.slice(-7).reduce((sum, d) => sum + d.value, 0),
  };
}
