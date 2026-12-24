import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';

export const getSession = cache(() => getServerSession(authOptions));

/** Sends signed-out visitors to sign in, then back to where they were going. */
export async function requireUser(returnTo: string) {
  const session = await getSession();
  if (!session?.user) redirect(`/auth/signin?next=${encodeURIComponent(returnTo)}`);
  return session.user;
}

/** Signed in with a verified email: allowed to see players and contact details. */
export const isMember = (session: { user?: { emailVerified?: unknown } } | null) =>
  !!session?.user?.emailVerified;
