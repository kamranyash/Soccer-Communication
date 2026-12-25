import 'server-only';
import { prisma } from './db';

/** The thread between two people, started if there isn't one. Null when the other person can't be reached. */
export async function openConversation(me: string, other: string): Promise<string | null> {
  if (me === other) return null;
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

  const created = await prisma.conversation.create({
    data: { participants: { create: [{ userId: me }, { userId: other }] } },
    select: { id: true },
  });
  return created.id;
}

/** Sends one message and returns its thread, or null when the other person can't be reached. */
export async function sendDirect(from: string, to: string, body: string): Promise<string | null> {
  const conversationId = await openConversation(from, to);
  if (!conversationId) return null;
  await prisma.$transaction([
    prisma.message.create({ data: { conversationId, senderUserId: from, body } }),
    prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);
  return conversationId;
}
