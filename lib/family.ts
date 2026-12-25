import 'server-only';
import type { Prisma } from '@prisma/client';
import type { Session } from 'next-auth';
import { cookies, headers } from 'next/headers';
import type { z } from 'zod';
import { prisma } from './db';
import type { childSchema } from './schemas';

/**
 * Parents sign in, and each of their children has a player's account that nobody can sign in to.
 * Games, messages, photos and everything else belong to a player, so while a parent looks after a
 * child, the session is that child's. Only `accountId` still says who signed in.
 */

export const MAX_CHILDREN = 10;

const OPEN = 'child';

/** Remembers which child the parent has open. It only chooses between their own. */
export const openNext = async (id: string) =>
  (await cookies()).set(OPEN, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 365 * 24 * 60 * 60,
  });

/** Turns a parent's session into the session of the child they have open. */
export async function openChild(user: Session['user']) {
  const rows = await prisma.user
    .findMany({
      where: { parentId: user.accountId },
      select: { id: true, playerProfile: { select: { firstName: true, photoUrl: true, position: true, region: true } } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    })
    .catch((error) => {
      console.error('Could not load a parent’s children:', error);
      return null;
    });
  // Not the same as having none. requireUser tells them apart.
  if (!rows) return;

  user.children = rows.map(({ id, playerProfile: p }, i) => ({
    id,
    name: p?.firstName?.trim() || `Child ${i + 1}`,
    photoUrl: p?.photoUrl ?? null,
    position: p?.position ?? null,
    region: p?.region ?? null,
  }));
  // A page says which child it shows, because another tab may have moved on to a different one.
  // If that child is gone, nobody is open: saving to a brother or sister would be worse than an error.
  const shown = (await headers()).get('x-child');
  const chosen = shown ?? (await cookies()).get(OPEN)?.value;
  const child = user.children.find((c) => c.id === chosen) ?? (shown ? undefined : user.children[0]);
  if (!child) return;
  user.id = child.id;
  user.role = 'PLAYER';
}

/** A child's account. It's as verified as its parent's, and has no email to sign in with. */
export const newChild = (child: z.output<typeof childSchema>, emailVerified: Date | null) =>
  ({
    role: 'PLAYER',
    password: 'none', // Not a hash, so no password matches it.
    emailVerified,
    playerProfile: { create: child },
  }) satisfies Prisma.UserCreateWithoutParentInput;

/** Every account that is this person's own: a parent's children, or just themselves. */
export const ownIds = (user: Session['user']) => user.children?.map((c) => c.id) ?? [user.id];
