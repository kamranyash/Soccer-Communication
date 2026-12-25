import { NextRequest } from 'next/server';
import { Refusal, requireParent, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { openNext } from '@/lib/family';

type Context = { params: Promise<{ id: string }> };

/** Opens one of the parent's own children. */
export const PUT = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const { children } = await requireParent();
    if (!children.some((c) => c.id === id)) throw new Refusal(404, 'That child isn’t on your account.');
    await openNext(id);
  });

/** Takes a child off the parent's account, with their profile and everything on it. */
export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const { accountId } = await requireParent();
    const { count } = await prisma.user.deleteMany({ where: { id, parentId: accountId } });
    if (!count) throw new Refusal(404, 'That child isn’t on your account.');
  });
