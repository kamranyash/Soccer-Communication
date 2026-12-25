'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { mutate } from 'swr';
import { sendJson } from '@/lib/submit';
import { ME_URL } from './useMe';

/** Lets a parent move on to another of their children. `current` is the one this page shows. */
export default function useOpenChild(current: string) {
  const router = useRouter();
  const { data, status, update } = useSession();
  const [chosen, setChosen] = useState<string | null>(null);
  const [error, setError] = useState('');

  const open = async (id: string) => {
    if (id === current) return;
    setChosen(id);
    setError('');
    try {
      await sendJson(`/api/children/${id}`, 'PUT');
      mutate(ME_URL);
      router.refresh();
    } catch (err) {
      setChosen(null);
      setError((err as Error).message);
    }
  };

  // Once the page has moved on, the session in this browser has to as well. Not from open(), because
  // update() does nothing while the session is still loading.
  const signedInAs = data?.user?.id;
  useEffect(() => {
    if (chosen === current && status === 'authenticated' && signedInAs !== current) update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen, current, status, signedInAs]);

  const opening = chosen && chosen !== current ? chosen : null;
  return { open, opening, error };
}
