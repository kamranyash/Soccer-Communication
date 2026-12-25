import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { stillOn } from '@/lib/games';
import { scrimmageDate } from '@/lib/scrimmage-data';
import { scrimmageSchema } from '@/lib/schemas';

const MAX_AT_ONCE = 20;

export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember(true);
    const { date, ...fields } = await readBody(req, scrimmageSchema);
    const when = scrimmageDate(date);
    if ((await prisma.scrimmage.count({ where: { coachId: user.id, ...stillOn() } })) >= MAX_AT_ONCE) {
      throw new Refusal(400, `You already have ${MAX_AT_ONCE} scrimmages up. Delete one before you post another.`);
    }
    return prisma.scrimmage.create({ data: { ...fields, date: when, coachId: user.id }, select: { id: true } });
  });
