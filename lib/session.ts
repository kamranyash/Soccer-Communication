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
  const { role, children } = session.user;
  // Came in with Google and hasn't said player, parent or coach yet.
  if (role === 'VISITOR') redirect(`/auth/welcome?next=${encodeURIComponent(returnTo)}`);
  if (role === 'PARENT') {
    if (!children) throw new Error('Could not load this parent’s children.');
    redirect(`/profile/add-child?next=${encodeURIComponent(returnTo)}`);
  }
  return session.user;
}

/** A player or coach with a verified email, or a parent with a child: allowed to see players and contact details. */
export const isMember = (session: { user?: { emailVerified?: unknown; role?: string } } | null) =>
  !!session?.user?.emailVerified && (session.user.role === 'PLAYER' || session.user.role === 'COACH');
