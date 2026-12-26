import 'server-only';
import { cache } from 'react';
import type { Prisma } from '@prisma/client';
import { prisma } from './db';
import { APPROVAL } from './approval';
import { initialOnly, PAST_AFTER_MS } from './format';
import { findListings, nextSession, sessionDate, type Listing } from './listings';
import { POSITION_ALIASES, type Side } from './options';

export const PAGE_SIZE = 24;

/**
 * What anyone on the internet may see. Contact details and account emails are
 * deliberately missing: they are only read in the signed-in queries below.
 */
const publicPlayer = {
  userId: true,
  firstName: true,
  lastName: true,
  position: true,
  level: true,
  ageGroup: true,
  region: true,
} satisfies Prisma.PlayerProfileSelect;

/** Many players are minors, so photos and teams are for members `seesPlayers` lets through. */
const playerCard = {
  ...publicPlayer,
  photoUrl: true,
  team: true,
} satisfies Prisma.PlayerProfileSelect;

export const coachCard = {
  userId: true,
  firstName: true,
  lastName: true,
  photoUrl: true,
  club: true,
  teamName: true,
  level: true,
  region: true,
  record: true,
} satisfies Prisma.CoachProfileSelect;

const media = {
  select: { id: true, type: true, url: true, caption: true },
  orderBy: { createdAt: 'desc' },
} as const;

const postCard = {
  id: true,
  type: true,
  title: true,
  description: true,
  date: true,
  location: true,
  region: true,
  needs: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  coachUserId: true,
  coach: { select: coachCard },
} satisfies Prisma.PostSelect;

export type PlayerCard = Prisma.PlayerProfileGetPayload<{ select: typeof publicPlayer }> & {
  photoUrl?: string | null;
  team?: string | null;
};
export type CoachCard = Prisma.CoachProfileGetPayload<{ select: typeof coachCard }>;
export type PostCard = Prisma.PostGetPayload<{ select: typeof postCard }>;

export const listed = { isPublic: true, user: { emailVerified: { not: null } } };
/** Coaches join the coach lists once their profile says something. Before that the card would be blank. */
const listedCoach = { ...listed, OR: [{ club: { not: null } }, { bio: { not: null } }] } satisfies Prisma.CoachProfileWhereInput;
export const like = (value: string) => ({ contains: value, mode: 'insensitive' as const });
const upcoming = () => ({
  OR: [{ date: null }, { date: { gte: new Date(Date.now() - PAST_AFTER_MS) } }],
});

export type Filters = {
  search?: string;
  level?: string;
  region?: string;
  ageGroup?: string;
  gender?: Side;
  /** Leaves out only what's clearly for the other side, so a tryout that doesn't say stays in. */
  suits?: Side;
  position?: string;
  type?: string;
  /** Scrimmages: the posting team has one, or needs one. */
  field?: string;
  sort?: string;
  page?: number;
};

export const paging = (page = 1) => ({ take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE });

export async function listPlayers(
  f: Filters,
  sees: boolean
): Promise<{ items: PlayerCard[]; total: number }> {
  const and: Prisma.PlayerProfileWhereInput[] = [];
  if (f.search) {
    and.push({
      OR: [
        { firstName: like(f.search) },
        { position: like(f.search) },
        // Matching on hidden fields would reveal them.
        ...(sees ? [{ lastName: like(f.search) }, { team: like(f.search) }] : []),
      ],
    });
  }
  if (f.position) {
    and.push({
      OR: (POSITION_ALIASES[f.position] ?? [f.position]).map((alias) => ({
        // Two- and three-letter codes must be the whole value, or "st" would match "best".
        position: alias.length <= 3 ? { equals: alias, mode: 'insensitive' as const } : like(alias),
      })),
    });
  }
  const where: Prisma.PlayerProfileWhereInput = {
    ...listed,
    ...(f.level && { level: f.level }),
    ...(f.region && { region: f.region }),
    ...(f.ageGroup && { ageGroup: { equals: f.ageGroup, mode: 'insensitive' } }),
    AND: and,
  };
  const [items, total] = await Promise.all([
    prisma.playerProfile.findMany({
      where,
      select: sees ? playerCard : publicPlayer,
      orderBy: f.sort === 'active' ? { updatedAt: 'desc' } : { createdAt: 'desc' },
      ...paging(f.page),
    }),
    prisma.playerProfile.count({ where }),
  ]);
  return {
    items: sees ? items : items.map((p) => ({ ...p, lastName: initialOnly(p.lastName) })),
    total,
  };
}

export async function listCoaches(f: Filters) {
  const where: Prisma.CoachProfileWhereInput = {
    ...listedCoach,
    ...(f.level && { level: f.level }),
    ...(f.region && { region: f.region }),
    ...(f.search && {
      AND: {
        OR: [
          { firstName: like(f.search) },
          { lastName: like(f.search) },
          { club: like(f.search) },
          { teamName: like(f.search) },
        ],
      },
    }),
  };
  const [items, total] = await Promise.all([
    prisma.coachProfile.findMany({
      where,
      select: coachCard,
      orderBy: f.sort === 'active' ? { updatedAt: 'desc' } : { createdAt: 'desc' },
      ...paging(f.page),
    }),
    prisma.coachProfile.count({ where }),
  ]);
  return { items, total };
}

/** A coach's post, or a tryout found on a club's website. */
export type Spot = ({ kind: 'post' } & PostCard) | ({ kind: 'listing' } & Listing);

/** `approvedOnly` leaves out posts from coaches who are waiting for approval. */
export async function listSpots(f: Filters & { approvedOnly?: boolean }, pageSize = PAGE_SIZE): Promise<{ items: Spot[]; total: number }> {
  const and: Prisma.PostWhereInput[] = [upcoming()];
  const mentions = (value: string) => [
    { title: like(value) },
    { description: like(value) },
    { needs: like(value) },
  ];
  if (f.search) {
    and.push({ OR: [...mentions(f.search), { location: like(f.search) }, { coach: { club: like(f.search) } }] });
  }
  // Posts have no age field, so look for the age in what the coach wrote.
  if (f.ageGroup) {
    and.push({ OR: [f.ageGroup, f.ageGroup.replace('U', 'U-'), `${f.ageGroup.slice(1)}U`].flatMap(mentions) });
  }
  // Nor one for boys or girls.
  if (f.gender) and.push({ OR: mentions(f.gender) });
  if (f.suits) {
    const other = like(f.suits === 'Boys' ? 'Girls' : 'Boys');
    and.push({
      OR: [
        ...mentions(f.suits),
        // Needs can be empty, and nothing is ever "not like" an empty field.
        { NOT: [{ title: other }, { description: other }], OR: [{ needs: null }, { NOT: { needs: other } }] },
      ],
    });
  }
  const where: Prisma.PostWhereInput = {
    status: 'active',
    ...((f.type === 'TRYOUT' || f.type === 'GUEST_PLAYER') && { type: f.type }),
    ...(f.region && { region: f.region }),
    coach: {
      ...listed,
      ...(f.level && { level: f.level }),
      ...(f.approvedOnly && { OR: [{ approvedAt: { not: null } }, { user: { admin: { isNot: null } } }] }),
    },
    AND: and,
  };
  const end = (f.page ?? 1) * pageSize;
  const [posts, postTotal] = await Promise.all([
    prisma.post.findMany({
      where,
      select: postCard,
      orderBy: [{ date: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
      // Listings are merged in below, so a page can need any of the posts up to its end.
      take: end,
    }),
    prisma.post.count({ where }),
  ]);
  const listings = findListings(f);
  const when = (spot: Spot) =>
    spot.kind === 'post' ? spot.date?.getTime() ?? Infinity : sessionDate(nextSession(spot)).getTime();
  const items = [
    ...posts.map((p): Spot => ({ kind: 'post', ...p })),
    ...listings.map((l): Spot => ({ kind: 'listing', ...l })),
  ]
    .map((spot) => ({ spot, at: when(spot) }))
    .sort((a, b) => (a.at === b.at ? 0 : a.at - b.at))
    .slice(end - pageSize, end)
    .map(({ spot }) => spot);
  return { items, total: postTotal + listings.length };
}

/** A post anyone can open, plus the owner's own hidden posts. */
export const getPost = cache(async (id: string, viewerId?: string) => {
  const post = await prisma.post.findUnique({
    where: { id },
    select: {
      ...postCard,
      coach: { select: { ...coachCard, isPublic: true, user: { select: { emailVerified: true } } } },
    },
  });
  if (!post) return null;
  const visible = post.status === 'active' && post.coach.isPublic && !!post.coach.user.emailVerified;
  if (!visible && post.coachUserId !== viewerId) return null;
  return post;
});

export const listMyPosts = (coachUserId: string) =>
  prisma.post.findMany({ where: { coachUserId }, select: postCard, orderBy: { createdAt: 'desc' } });

/** Contact details are only included for a signed-in viewer. */
export const getCoach = cache(async (userId: string, signedIn: boolean) =>
  prisma.coachProfile.findFirst({
    where: { userId, ...listed },
    select: {
      ...coachCard,
      bio: true,
      media,
      contactEmail: signedIn,
      contactPhone: signedIn,
      posts: {
        where: { status: 'active', ...upcoming() },
        select: postCard,
        orderBy: [{ date: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }],
      },
    },
  })
);

/** Full player profile. Callers must check `seesPlayers` first. */
export const getPlayerForMember = cache(async (userId: string) => {
  const player = await prisma.playerProfile.findFirst({
    where: { userId, ...listed },
    select: {
      ...playerCard,
      bio: true,
      contactEmail: true,
      contactPhone: true,
      media,
      user: { select: { parentId: true } },
    },
  });
  if (!player) return null;
  // Whether a parent runs it is for members to know. Which parent isn't.
  const { user, ...rest } = player;
  return { ...rest, accountId: user.parentId ?? player.userId, byParent: !!user.parentId };
});

const ownFields = {
  firstName: true,
  lastName: true,
  photoUrl: true,
  level: true,
  region: true,
  bio: true,
  contactEmail: true,
  contactPhone: true,
  isPublic: true,
} as const;

export const getOwnPlayer = cache((userId: string) =>
  prisma.playerProfile.findUnique({
    where: { userId },
    select: {
      ...ownFields,
      team: true,
      position: true,
      ageGroup: true,
      gender: true,
      media,
    },
  })
);

export const getOwnCoach = cache((userId: string) =>
  prisma.coachProfile.findUnique({
    where: { userId },
    select: { ...ownFields, club: true, teamName: true, record: true, media },
  })
);

export type OwnPlayer = NonNullable<Awaited<ReturnType<typeof getOwnPlayer>>>;
export type OwnCoach = NonNullable<Awaited<ReturnType<typeof getOwnCoach>>>;

/** Whether the player directory has anyone in it yet. */
export const anyPlayers = async () => !!(await prisma.playerProfile.findFirst({ where: listed, select: { id: true } }));
/** The same for the coach directory. */
export const anyCoaches = async () => !!(await prisma.coachProfile.findFirst({ where: listedCoach, select: { id: true } }));

/** Everything a search engine should know about. Players are never included. */
export async function listIndexable() {
  const [posts, coaches] = await Promise.all([
    prisma.post.findMany({
      where: { status: 'active', coach: listed, ...upcoming() },
      select: { id: true, updatedAt: true, region: true },
      orderBy: { updatedAt: 'desc' },
      take: 20000,
    }),
    prisma.coachProfile.findMany({
      where: listedCoach,
      select: { userId: true, updatedAt: true, region: true },
      orderBy: { updatedAt: 'desc' },
      take: 20000,
    }),
  ]);
  return { posts, coaches, listings: findListings({}) };
}

const memberSelect = {
  id: true,
  role: true,
  parentId: true,
  admin: APPROVAL.admin,
  playerProfile: { select: { firstName: true, lastName: true, photoUrl: true } },
  coachProfile: { select: { firstName: true, lastName: true, photoUrl: true, approvedAt: true } },
} satisfies Prisma.UserSelect;

type Person = { userId: string; user: Prisma.UserGetPayload<{ select: typeof memberSelect }> };

/**
 * A coach who's waiting for approval can see that a player wrote, but not what, or more of who than visitors do.
 * Everything about players in a conversation has to go through here.
 */
function forReader<P extends Person, M extends { body: string }, C extends { participants: P[]; messages: M[] }>(
  conversation: C,
  own: string[],
  approved: boolean
) {
  const locked = !approved && conversation.participants.some((p) => !own.includes(p.userId) && p.user.role !== 'COACH');
  if (!locked) return { ...conversation, locked };
  return {
    ...conversation,
    locked,
    participants: conversation.participants.map((p) => ({
      ...p,
      user: {
        ...p.user,
        playerProfile: p.user.playerProfile && {
          firstName: p.user.playerProfile.firstName,
          lastName: initialOnly(p.user.playerProfile.lastName),
          photoUrl: null,
        },
      },
    })),
    messages: conversation.messages.map((m) => ({ ...m, body: '' })),
  };
}

export const listConversations = async ({ id: userId, approved }: { id: string; approved: boolean }) => {
  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId, isBlocked: false } } },
    select: {
      id: true,
      participants: { select: { userId: true, lastReadAt: true, user: { select: memberSelect } } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { body: true, createdAt: true, senderUserId: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
  return conversations.map((c) => forReader(c, [userId], approved));
};

/** `ownIds` is everyone the reader answers for: themselves, or a parent's children. */
export async function getConversation(id: string, ownIds: string[], approved: boolean) {
  const conversation = await prisma.conversation.findFirst({
    where: { id, participants: { some: { userId: { in: ownIds }, isBlocked: false } } },
    select: {
      id: true,
      participants: { select: { userId: true, user: { select: memberSelect } } },
      messages: {
        orderBy: { createdAt: 'asc' },
        select: { id: true, body: true, createdAt: true, senderUserId: true },
      },
    },
  });
  return conversation && forReader(conversation, ownIds, approved);
}
