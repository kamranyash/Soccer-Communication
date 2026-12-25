'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Reloads the data on a page every minute while someone is looking at it. */
export default function KeepFresh() {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && router.refresh();
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router]);
  return null;
}
