import { NextRequest } from 'next/server';
import { Refusal, readBody, requireApproved, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { pickupTimes } from '@/lib/pickup-times';
import { pickupSchema } from '@/lib/schemas';

const MAX_AT_ONCE = 5;

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireApproved();
    const { when, startsAt, minutes, ...fields } = await readBody(req, pickupSchema);
    const times = pickupTimes({ when, startsAt, minutes });
    const open = await prisma.pickupGame.count({
      where: { hostId: user.id, cancelledAt: null, endsAt: { gt: new Date() } },
    });
    if (open >= MAX_AT_ONCE) {
      throw new Refusal(400, `You already have ${MAX_AT_ONCE} games up. Cancel one before you post another.`);
    }
    return prisma.pickupGame.create({ data: { ...fields, ...times, hostId: user.id }, select: { id: true } });
  });
