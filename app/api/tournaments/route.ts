import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { tournamentSchema } from '@/lib/schemas';
import { today } from '@/lib/tournament-dates';

const MAX_AT_ONCE = 20;

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember(true);
    const data = await readBody(req, tournamentSchema);
    if (data.ends < today()) throw new Refusal(400, 'Those days have already passed.');
    if ((await prisma.tournament.count({ where: { coachId: user.id, ends: { gte: today() } } })) >= MAX_AT_ONCE) {
      throw new Refusal(400, `You already have ${MAX_AT_ONCE} tournaments up. Delete one before you post another.`);
    }
    return prisma.tournament.create({ data: { ...data, coachId: user.id }, select: { id: true } });
  });
