import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { WAIT_FIRST } from '@/lib/approval';
import { sendDirect } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { formatDayTime } from '@/lib/format';
import { pickupTimes } from '@/lib/pickup-times';
import { pickupSchema } from '@/lib/schemas';

type Context = { params: Promise<{ id: string }> };

/** A game its host can still change, with the players who are in. */
async function ownGame(id: string) {
  const user = await requireMember();
  const game = await prisma.pickupGame.findFirst({
    where: { id, hostId: user.id, cancelledAt: null, endsAt: { gt: new Date() } },
    include: { going: { select: { userId: true } } },
  });
  if (!game) throw new Refusal(404, 'This game is over, cancelled or belongs to someone else.');
  return { user, game };
}

/** Players may already be on their way, so tell them. One that can't be reached doesn't stop the rest. */
async function tell(from: string, going: { userId: string }[], body: string) {
  await Promise.allSettled(going.map((g) => sendDirect(from, g.userId, body, true)));
}

export const PUT = (req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { user, game } = await ownGame((await params).id);
    if (!user.approved) throw new Refusal(403, WAIT_FIRST);
    const { when, startsAt, minutes, ...fields } = await readBody(req, pickupSchema);
    const times = pickupTimes({ when, startsAt, minutes }, game.startsAt);
    await prisma.pickupGame.update({ where: { id: game.id }, data: { ...fields, ...times } });

    const moved = fields.place !== game.place || fields.city !== game.city;
    const retimed = Math.abs(times.startsAt.getTime() - game.startsAt.getTime()) >= 60 * 1000;
    if (moved || retimed) {
      await tell(
        user.id,
        game.going,
        `The pickup game you’re in has changed. It’s now ${formatDayTime(times.startsAt)} at ${fields.place}, ${fields.city}.`
      );
    }
  });

/** Cancels. The game stays up, marked cancelled, until it would have ended. */
export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { user, game } = await ownGame((await params).id);
    const { count } = await prisma.pickupGame.updateMany({
      where: { id: game.id, cancelledAt: null },
      data: { cancelledAt: new Date() },
    });
    if (count) {
      await tell(
        user.id,
        game.going,
        `The pickup game on ${formatDayTime(game.startsAt)} at ${game.place}, ${game.city} is cancelled.`
      );
    }
  });
