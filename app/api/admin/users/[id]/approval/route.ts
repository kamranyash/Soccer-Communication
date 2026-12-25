import { isAdmin } from '@/lib/admin';
import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

async function setApproved(userId: string, approvedAt: Date | null) {
  if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
  const { count } = await prisma.coachProfile.updateMany({ where: { userId }, data: { approvedAt } });
  if (!count) throw new Refusal(404, 'That coach’s account is gone.');
}

/** Lets a coach see and message players. */
export const POST = (_req: Request, { params }: Context) => respond(async () => setApproved((await params).id, new Date()));

/** Takes that away again. It counts from their next click. */
export const DELETE = (_req: Request, { params }: Context) => respond(async () => setApproved((await params).id, null));
