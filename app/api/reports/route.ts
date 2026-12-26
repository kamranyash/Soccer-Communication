import { NextRequest } from 'next/server';
import { tellAboutReport } from '@/lib/admin-email';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { accountOf } from '@/lib/conversations';
import { prisma } from '@/lib/db';
import { limit } from '@/lib/rate-limit';
import { reportSchema } from '@/lib/schemas';

/** Tells the owner about someone. It shows up on /admin/reports and in an email to the admins, and the other person isn't told. */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const user = await requireMember();
    const { userId, conversationId, why, details } = await readBody(req, reportSchema);
    const target = await prisma.user.findFirst({ where: { id: userId, role: { in: ['PLAYER', 'COACH'] } }, select: { role: true } });
    if (!target) throw new Refusal(404, 'That account is gone.');
    if ((await accountOf(userId)) === user.accountId) throw new Refusal(400, 'That’s your own account.');
    // Only kept when it's really a conversation between these two.
    const together = conversationId
      ? await prisma.conversationParticipant.count({ where: { conversationId, userId: { in: [user.id, userId] } } })
      : 0;
    await limit('report', user.accountId, 'You’ve sent a lot of reports today. Write to us on the contact page instead.');
    const { id } = await prisma.report.create({
      data: {
        reporterUserId: user.accountId,
        targetType: target.role === 'COACH' ? 'coach' : 'player',
        targetId: userId,
        reason: [why, details].filter(Boolean).join('\n'),
        conversationId: together === 2 ? conversationId : null,
      },
      select: { id: true },
    });
    await tellAboutReport(id);
  });
