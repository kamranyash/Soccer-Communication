import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { Refusal } from './api';
import { prisma } from './db';
import { getSession } from './session';

/**
 * The owner's email address, mixed with the key of their private /numbers link. The code is public,
 * so the address isn't in it, and without the key this can't be used to check a guess.
 *
 * Opening that link while signed in with that address makes the account an admin, once and for good.
 * The link alone does nothing for anyone else, and neither does the address.
 */
const OWNER = '6400554e67e176913f7d5e896f38ade0bf47cb0591718b985bc5b9a2ead02c63';

export async function unlockAdmin(key: string): Promise<boolean> {
  const id = (await getSession())?.user?.accountId;
  if (!id) return false;
  const user = await prisma.user.findUnique({ where: { id }, select: { email: true, emailVerified: true } });
  if (!user?.email || !user.emailVerified) return false;
  const proof = createHmac('sha256', key).update(user.email.toLowerCase()).digest();
  if (!timingSafeEqual(proof, Buffer.from(OWNER, 'hex'))) return false;
  await prisma.admin.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
  return true;
}

/** Asks the database every time, so it never goes by what an old sign-in says. */
export const isAdmin = cache(async () => {
  const id = (await getSession())?.user?.accountId;
  if (!id) return false;
  return !!(await prisma.admin.findFirst({ where: { userId: id, user: { emailVerified: { not: null } } }, select: { userId: true } }));
});

/**
 * An admin adding or removing another one. Nobody can remove themselves, so a slip can't lock everyone out.
 * Asks for a verified email because until then anyone could have signed up with that address.
 */
export async function setAdmin(id: string, admin: boolean) {
  if (!(await isAdmin())) throw new Refusal(404, 'Not found.');
  if (id === (await getSession())?.user?.accountId) throw new Refusal(403, 'You can’t change this for your own account.');
  if (!admin) {
    await prisma.admin.deleteMany({ where: { userId: id } });
    return;
  }
  const user = await prisma.user.findUnique({ where: { id }, select: { email: true, emailVerified: true } });
  if (!user) throw new Refusal(404, 'That account is gone.');
  if (!user.email) throw new Refusal(400, 'A child’s profile can’t be an admin.');
  if (!user.emailVerified) throw new Refusal(400, 'They have to verify their email first.');
  await prisma.admin.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
}

/** Every admin page starts with this. Everyone else gets "page not found", signed in or not. */
export async function requireAdmin() {
  if (!(await isAdmin())) notFound();
}

/** The tab's title, which would give the page away to anyone who only gets "page not found". */
export const adminMetadata = (title: string) => async (): Promise<Metadata> => ({
  title: (await isAdmin()) ? title : 'Page not found',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
});
