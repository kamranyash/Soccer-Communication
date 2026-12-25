'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import useSWR from 'swr';

export const ME_URL = '/api/me';

/** `admin` only decides whether the menu has the link. The pages behind it ask the database. */
type Face = { photoUrl: string | null; initials: string; admin?: boolean };
type Me = Partial<Face> & { role: string };

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function remembered(): Me | null {
  try {
    return JSON.parse(localStorage.getItem('me') ?? 'null');
  } catch {
    return null; // Storage is switched off.
  }
}

function remember(me: Me | null) {
  try {
    if (me) localStorage.setItem('me', JSON.stringify(me));
    else localStorage.removeItem('me');
  } catch {}
}

export function leave() {
  remember(null);
  return signOut({ callbackUrl: '/' });
}

const load = async (url: string): Promise<(Face & { unread: number; unreadBy?: Record<string, number> }) | undefined> => {
  const res = await fetch(url);
  return res.ok ? res.json() : undefined;
};

/** Unread conversations, kept up to date while the page is open. For a parent, `unreadBy` splits them by child. */
export function useAccount() {
  const { status } = useSession();
  return useSWR(status === 'authenticated' ? ME_URL : null, load, { refreshInterval: 30000 }).data;
}

/**
 * Who is signed in, for the menu. Asking the server can take a second, so it goes by
 * last time until the server answers. `undefined` means this browser hasn't been asked yet.
 */
export default function useMe() {
  const { data: session, status } = useSession();
  const account = useAccount();
  const [last, setLast] = useState<Me | null>();
  useIsomorphicLayoutEffect(() => setLast(remembered()), []);

  const role = session?.user.role;
  const { photoUrl, initials, admin } = account ?? {};
  useEffect(() => {
    if (status === 'loading') return;
    const me = role ? { ...remembered(), role, ...(initials !== undefined && { photoUrl, initials, admin }) } : null;
    remember(me);
    setLast(me);
  }, [status, role, photoUrl, initials, admin]);

  const me = status === 'loading' ? last : role ? { ...last, role } : null;
  return { me, waiting: last === undefined, unread: account?.unread ?? 0 };
}
