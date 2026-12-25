import { z } from 'zod';
import { isAdmin, setAdmin } from '@/lib/admin';
import { readBody, Refusal, respond } from '@/lib/api';
import { prisma } from '@/lib/db';

const change = z.object({ admin: z.boolean() });

/** Makes someone an admin, or stops them being one. */
export const PATCH = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  respond(async () => {
    // Before anything is read, so the answer is the same for everyone else whatever they send.
    if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
    const { id } = await params;
    await setAdmin(id, (await readBody(req, change)).admin);
  });

/** An admin deleting someone's account, with the same result as members deleting their own. */
export const DELETE = (_req: Request, { params }: { params: Promise<{ id: string }> }) =>
  respond(async () => {
    const { id } = await params;
    if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
    const user = await prisma.user.findUnique({ where: { id }, select: { admin: { select: { userId: true } } } });
    if (!user) throw new Refusal(404, 'That account is already gone.');
    if (user.admin) throw new Refusal(403, 'This account runs the site, so it can’t be deleted here.');
    // Everything they own goes with it.
    await prisma.user.deleteMany({ where: { id, admin: null } });
  });
