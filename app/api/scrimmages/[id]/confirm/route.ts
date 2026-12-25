import { NextRequest } from 'next/server';
import { z } from 'zod';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { sendDirect } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { scrimmageSummary } from '@/lib/scrimmage-data';

type Context = { params: Promise<{ id: string }> };

/** Picks one of the teams that asked and lets their coach know. */
export const POST = (req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const user = await requireMember(true);
    const { coachId } = await readBody(req, z.object({ coachId: z.string().min(1) }));
    const { count } = await prisma.scrimmage.updateMany({
      where: { id, coachId: user.id, opponentId: null, asks: { some: { coachId } } },
      data: { opponentId: coachId },
    });
    if (!count) throw new Refusal(409, 'That team can’t be confirmed anymore. Reload the page.');
    const scrimmage = await prisma.scrimmage.findUniqueOrThrow({ where: { id } });
    await sendDirect(user.id, coachId, `You’re on for our scrimmage: ${scrimmageSummary(scrimmage)}.`);
  });

/** Either coach can pull out. The scrimmage goes back on the list. */
export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const user = await requireMember(true);
    const scrimmage = await prisma.scrimmage.findFirst({
      where: { id: (await params).id, opponentId: { not: null }, OR: [{ coachId: user.id }, { opponentId: user.id }] },
    });
    if (!scrimmage) throw new Refusal(404, 'This scrimmage isn’t confirmed.');
    const opponentId = scrimmage.opponentId!;
    await prisma.$transaction([
      prisma.scrimmage.update({ where: { id: scrimmage.id }, data: { opponentId: null } }),
      prisma.scrimmageAsk.deleteMany({ where: { scrimmageId: scrimmage.id, coachId: opponentId } }),
    ]);
    const other = user.id === opponentId ? scrimmage.coachId : opponentId;
    await sendDirect(user.id, other, `Our scrimmage is off: ${scrimmageSummary(scrimmage)}.`);
  });
