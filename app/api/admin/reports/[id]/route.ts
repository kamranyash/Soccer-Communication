import { isAdmin } from '@/lib/admin';
import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

async function setStatus(id: string, status: 'handled' | 'pending') {
  if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
  const { count } = await prisma.report.updateMany({ where: { id }, data: { status } });
  if (!count) throw new Refusal(404, 'That report is gone. Whoever sent it deleted their account.');
}

export const POST = (_req: Request, { params }: Context) => respond(async () => setStatus((await params).id, 'handled'));
export const DELETE = (_req: Request, { params }: Context) => respond(async () => setStatus((await params).id, 'pending'));
