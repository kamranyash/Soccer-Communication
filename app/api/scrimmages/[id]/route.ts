import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { sendDirect } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { toPacificInput } from '@/lib/format';
import { scrimmageDate, scrimmageSummary } from '@/lib/scrimmage-data';
import { scrimmageSchema } from '@/lib/schemas';

type Context = { params: Promise<{ id: string }> };

async function ownScrimmage(id: string) {
  const user = await requireMember(true);
  const scrimmage = await prisma.scrimmage.findFirst({ where: { id, coachId: user.id } });
  if (!scrimmage) throw new Refusal(404, 'This scrimmage no longer exists or belongs to another coach.');
  return { user, scrimmage };
}

export const PUT = (req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { user, scrimmage } = await ownScrimmage((await params).id);
    const { date, ...fields } = await readBody(req, scrimmageSchema);
    const same = date === (toPacificInput(scrimmage.date) || null);
    const updated = await prisma.scrimmage.update({
      where: { id: scrimmage.id },
      data: { ...fields, date: same ? scrimmage.date : scrimmageDate(date) },
    });
    if (scrimmage.opponentId && scrimmageSummary(updated) !== scrimmageSummary(scrimmage)) {
      await sendDirect(user.id, scrimmage.opponentId, `Our scrimmage has changed. It’s now ${scrimmageSummary(updated)}.`);
    }
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { user, scrimmage } = await ownScrimmage((await params).id);
    await prisma.scrimmage.delete({ where: { id: scrimmage.id } });
    if (scrimmage.opponentId && (!scrimmage.date || scrimmage.date > new Date())) {
      await sendDirect(user.id, scrimmage.opponentId, `Our scrimmage is off: ${scrimmageSummary(scrimmage)}.`);
    }
  });
