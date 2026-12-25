import { NextRequest } from 'next/server';
import { Refusal, requireMember, respond } from '@/lib/api';
import { accountOf } from '@/lib/conversations';
import { prisma } from '@/lib/db';

/** Whose account is asking, and whose it's about. Blocks are between accounts, so a parent's covers their children. */
async function pair(req: NextRequest) {
  const { accountId: blockerId } = await requireMember();
  const { userId } = await req.json().catch(() => ({}));
  const blockedId = typeof userId === 'string' ? await accountOf(userId) : null;
  if (!blockedId) throw new Refusal(404, 'That account is gone.');
  if (blockedId === blockerId) throw new Refusal(400, 'That’s your own account.');
  return { blockerId, blockedId };
}

/** Stops messages between two accounts, both ways. The other person isn't told. */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const ids = await pair(req);
    await prisma.block.upsert({ where: { blockerId_blockedId: ids }, create: ids, update: {} });
  });

export const DELETE = (req: NextRequest) =>
  respond(async () => {
    await prisma.block.deleteMany({ where: await pair(req) });
  });
