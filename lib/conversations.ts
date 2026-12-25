import 'server-only';
import { APPROVAL, isApproved, WAIT_FIRST } from './approval';
import { prisma } from './db';

/** Whose account someone is on. A child is on their parent's, so blocking works for the whole family. */
export async function accountOf(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, parentId: true } });
  return user && (user.parentId ?? user.id);
}

/** Who blocked whom between two accounts, if anyone did. */
export async function blocksBetween(mine: string, theirs: string | null) {
  if (!theirs) return { byMe: false, byThem: false };
  const rows = await prisma.block.findMany({
    where: { OR: [{ blockerId: mine, blockedId: theirs }, { blockerId: theirs, blockedId: mine }] },
    select: { blockerId: true },
  });
  return { byMe: rows.some((b) => b.blockerId === mine), byThem: rows.some((b) => b.blockerId === theirs) };
}

/** Doesn't say it was a block. Hidden and deleted profiles get the same words. */
export const UNREACHABLE = 'This person can’t be messaged right now.';

/**
 * Why one person can't write to another, or null when they can. Every way of sending a message asks this first.
 * `evenWaiting` is for words the site wrote itself, which a coach waiting for approval may still send.
 */
export async function whyNot(from: string, to: string, evenWaiting = false): Promise<string | null> {
  const people = await prisma.user.findMany({
    where: { id: { in: [from, to] } },
    select: { id: true, parentId: true, ...APPROVAL },
  });
  const [sender, reader] = [from, to].map((id) => people.find((p) => p.id === id));
  if (!sender || !reader) return UNREACHABLE;
  if (!evenWaiting && reader.role !== 'COACH' && !isApproved(sender)) return WAIT_FIRST;
  const { byMe, byThem } = await blocksBetween(sender.parentId ?? sender.id, reader.parentId ?? reader.id);
  return byMe ? 'You blocked this person. Unblock them to write.' : byThem ? UNREACHABLE : null;
}

/**
 * The thread between two people, started if there isn't one. Null when the other person can't be reached.
 * `beforeNew` runs only when a new thread is about to start, and can stop it by throwing.
 */
export async function openConversation(
  me: string,
  other: string,
  { beforeNew, evenWaiting }: { beforeNew?: () => Promise<void>; evenWaiting?: boolean } = {}
): Promise<string | null> {
  if (me === other || (await whyNot(me, other, evenWaiting))) return null;
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [{ participants: { some: { userId: me } } }, { participants: { some: { userId: other } } }],
      participants: { every: { userId: { in: [me, other] } } },
    },
    select: { id: true, participants: { where: { userId: me }, select: { isBlocked: true } } },
  });
  if (existing) return existing.participants[0]?.isBlocked ? null : existing.id;

  // Someone who hid their profile can only be reached in threads they already have.
  const listed = { isPublic: true };
  const reachable = await prisma.user.findFirst({
    where: {
      id: other,
      emailVerified: { not: null },
      OR: [{ playerProfile: listed }, { coachProfile: listed }],
    },
    select: { id: true },
  });
  if (!reachable) return null;

  await beforeNew?.();
  const created = await prisma.conversation.create({
    data: { participants: { create: [{ userId: me }, { userId: other }] } },
    select: { id: true },
  });
  return created.id;
}

/** Sends one message and returns its thread, or null when the other person can't be reached. */
export async function sendDirect(from: string, to: string, body: string, evenWaiting = false): Promise<string | null> {
  const conversationId = await openConversation(from, to, { evenWaiting });
  if (!conversationId) return null;
  await addMessage(conversationId, from, body);
  return conversationId;
}

/** Callers check first that this person may write here. */
export const addMessage = (conversationId: string, senderUserId: string, body: string) =>
  prisma.$transaction([
    prisma.message.create({ data: { conversationId, senderUserId, body }, select: MESSAGE }),
    prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);

export const MESSAGE = { id: true, body: true, createdAt: true, senderUserId: true } as const;
