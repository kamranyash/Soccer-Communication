import { NextRequest } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { listed } from '@/lib/queries';
import { tournamentExists } from '@/lib/tournaments';

type Context = { params: Promise<{ id: string }> };

/** A coach's team is going, or a player can guest there. */
export const POST = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id: tournamentId } = await params;
    const { id: userId, role, children } = await requireMember();
    if (!(await tournamentExists(tournamentId))) throw new Refusal(404, 'This tournament is over or was taken down.');
    const where = { ...listed, userId };
    const visible = role === 'COACH' ? await prisma.coachProfile.count({ where }) : await prisma.playerProfile.count({ where });
    if (!visible) {
      throw new Refusal(
        403,
        children
          ? 'That profile is hidden, so nobody would see it. Turn it on in the profile first.'
          : 'Your profile is hidden, so nobody would see you. Turn it on in your profile first.'
      );
    }
    await prisma.tournamentEntry.upsert({
      where: { tournamentId_userId: { tournamentId, userId } },
      create: { tournamentId, userId },
      update: {},
    });
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id: tournamentId } = await params;
    const { id: userId } = await requireMember();
    await prisma.tournamentEntry.deleteMany({ where: { tournamentId, userId } });
  });
