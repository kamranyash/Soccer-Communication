'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Pages made ahead of time can be old when nobody has visited for a while: the first
 * visitor sees that copy while a new one is made. `madeAt` swaps the new one in.
 * `live` also reloads the data every minute while someone is looking.
 */
export default function KeepFresh({ madeAt, live = false }: { madeAt?: number; live?: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!madeAt || Date.now() - madeAt < 90_000) return;
    const timer = setTimeout(() => router.refresh(), 2500);
    return () => clearTimeout(timer);
    // Once per visit, however often the data changes after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (!live) return;
    const refresh = () => document.visibilityState === 'visible' && router.refresh();
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router, live]);

  return null;
}
