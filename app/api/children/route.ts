import { NextRequest } from 'next/server';
import { readBody, Refusal, requireParent, respond, VERIFY_FIRST } from '@/lib/api';
import { prisma } from '@/lib/db';
import { MAX_CHILDREN, newChild, openNext } from '@/lib/family';
import { childSchema } from '@/lib/schemas';

/** A parent adding another child, who is then the one they have open. */
export const POST = (req: NextRequest) =>
  respond(async () => {
    const { accountId, emailVerified } = await requireParent();
    if (!emailVerified) throw new Refusal(403, VERIFY_FIRST);
    const child = await readBody(req, childSchema);
    const { id } = await prisma.$transaction(async (tx) => {
      // Holds the parent while counting, so pressing twice can't go past the limit.
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${accountId} FOR UPDATE`;
      if ((await tx.user.count({ where: { parentId: accountId } })) >= MAX_CHILDREN) {
        throw new Refusal(400, `You can have ${MAX_CHILDREN} children here. Write to us if you need more.`);
      }
      return tx.user.create({ data: { ...newChild(child, emailVerified), parentId: accountId }, select: { id: true } });
    });
    await openNext(id);
    return { id };
  });
