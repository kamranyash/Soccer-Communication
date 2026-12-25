import { NextRequest, NextResponse } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { WAIT_FIRST } from '@/lib/approval';
import { addMessage, MESSAGE, whyNot } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { limit } from '@/lib/rate-limit';
import { messageSchema } from '@/lib/schemas';

/** Who else is in a conversation. Refuses anyone who isn't in it themselves. */
async function myPlace(user: { id: string }, conversationId: string) {
  const people = await prisma.conversationParticipant.findMany({
    where: { conversationId },
    select: { userId: true, isBlocked: true, user: { select: { role: true } } },
  });
  const me = people.find((p) => p.userId === user.id);
  if (!me || me.isBlocked) throw new Refusal(403, 'You’re not in this conversation.');
  return people.find((p) => p.userId !== user.id);
}

/** Every message in a conversation, which also marks it read. */
export async function GET(req: NextRequest) {
  let messages: unknown[] = [];
  const failed = await respond(async () => {
    const user = await requireMember();
    const conversationId = req.nextUrl.searchParams.get('conversationId');
    if (!conversationId) throw new Refusal(400, 'Choose a conversation.');
    const other = await myPlace(user, conversationId);
    if (other && other.user.role !== 'COACH' && !user.approved) throw new Refusal(403, WAIT_FIRST);
    messages = await prisma.message.findMany({ where: { conversationId }, select: MESSAGE, orderBy: { createdAt: 'asc' } });
    await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId: user.id } },
      data: { lastReadAt: new Date() },
    });
  });
  return failed.ok ? NextResponse.json(messages) : failed;
}

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember();
    const { conversationId, body } = await readBody(req, messageSchema);
    const other = await myPlace(user, conversationId);
    const reason = other && (await whyNot(user.id, other.userId));
    if (reason) throw new Refusal(403, reason);
    await limit('messageFast', user.accountId, 'You’re sending messages too fast. Wait a minute, then try again.');
    await limit('messageDay', user.accountId, 'You’ve sent a lot of messages today. Try again tomorrow.');
    const [message] = await addMessage(conversationId, user.id, body);
    return message;
  });
