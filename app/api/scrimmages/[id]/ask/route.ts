import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { sendDirect } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { stillOn } from '@/lib/games';
import { listed } from '@/lib/queries';
import { askSchema } from '@/lib/schemas';

type Context = { params: Promise<{ id: string }> };

/** Offers a team for a scrimmage and sends the coach's message about it. */
export const POST = (req: NextRequest, { params }: Context) =>
  respond(async () => {
    const user = await requireMember(true);
    const { message } = await readBody(req, askSchema);
    const scrimmage = await prisma.scrimmage.findFirst({
      where: { id: (await params).id, opponentId: null, coach: listed, AND: [stillOn()] },
      select: { id: true, coachId: true },
    });
    if (!scrimmage) throw new Refusal(404, 'This scrimmage is taken or no longer up.');
    if (scrimmage.coachId === user.id) throw new Refusal(400, 'This is your own scrimmage.');

    const key = { scrimmageId: scrimmage.id, coachId: user.id };
    // Skips a repeat, so pressing twice sends one message.
    const { count } = await prisma.scrimmageAsk.createMany({ data: [key], skipDuplicates: true });
    if (!count) throw new Refusal(409, 'You already asked to play this one.');

    const conversationId = await sendDirect(user.id, scrimmage.coachId, message).catch(() => null);
    if (!conversationId) {
      await prisma.scrimmageAsk.deleteMany({ where: key });
      throw new Refusal(404, 'This coach can’t be messaged right now.');
    }
    return { conversationId };
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const user = await requireMember(true);
    await prisma.scrimmageAsk.deleteMany({
      where: { scrimmageId: (await params).id, coachId: user.id, scrimmage: { opponentId: null } },
    });
  });
