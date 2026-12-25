'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Notice from './Notice';
import { sendJson } from '@/lib/submit';

export default function MessageButton({
  userId,
  label,
  className = 'btn-primary w-full',
}: {
  userId: string;
  label: string;
  className?: string;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session?.user.id === userId) return null;

  if (status === 'unauthenticated') {
    return (
      <Link href={`/auth/signin?next=${encodeURIComponent(pathname)}`} className={className}>
        Sign in to message
      </Link>
    );
  }

  const start = async () => {
    setError('');
    setBusy(true);
    try {
      const { id } = await sendJson<{ id: string }>('/api/conversations', 'POST', { otherUserId: userId });
      router.push(`/profile/messages/${id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <button type="button" onClick={start} disabled={busy || status === 'loading'} className={className}>
        {busy ? 'Opening' : label}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
