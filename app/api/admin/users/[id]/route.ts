import { isAdmin } from '@/lib/admin';
import { Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

/** The owner deleting someone's account, with the same result as members deleting their own. */
export const DELETE = (_req: Request, { params }: { params: { id: string } }) =>
  respond(async () => {
    if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
    const user = await prisma.user.findUnique({ where: { id: params.id }, select: { admin: { select: { userId: true } } } });
    if (!user) throw new Refusal(404, 'That account is already gone.');
    if (user.admin) throw new Refusal(403, 'This account runs the site, so it can’t be deleted here.');
    // Everything they own goes with it.
    await prisma.user.deleteMany({ where: { id: params.id, admin: null } });
  });
