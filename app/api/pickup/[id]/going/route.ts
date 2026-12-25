import { NextRequest } from 'next/server';
import { Refusal, requireApproved, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

export const POST = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const user = await requireApproved();
    await prisma.$transaction(async (tx) => {
      // Holds the game while counting, so two people can't both take the last spot.
      await tx.$queryRaw`SELECT 1 FROM "PickupGame" WHERE "id" = ${id} FOR UPDATE`;
      const game = await tx.pickupGame.findFirst({
        where: { id, cancelledAt: null, endsAt: { gt: new Date() } },
        select: { hostId: true, needed: true, going: { select: { userId: true } } },
      });
      if (!game) throw new Refusal(404, 'This game is over or was cancelled.');
      if (game.hostId === user.id) throw new Refusal(400, 'This is your game, so you’re already in.');
      if (game.going.some((g) => g.userId === user.id)) return;
      if (game.needed && game.going.length >= game.needed) throw new Refusal(409, 'This game just filled up.');
      await tx.pickupPlayer.create({ data: { gameId: id, userId: user.id } });
    });
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const user = await requireMember();
    await prisma.pickupPlayer.deleteMany({ where: { gameId: (await params).id, userId: user.id } });
  });
