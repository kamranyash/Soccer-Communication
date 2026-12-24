'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Notice from './Notice';

export default function MessageButton({ userId, label }: { userId: string; label: string }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session?.user.id === userId) return null;

  if (status === 'unauthenticated') {
    return (
      <Link href={`/auth/signin?next=${encodeURIComponent(pathname)}`} className="btn-primary w-full">
        Sign in to message
      </Link>
    );
  }

  const start = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/messages/${data.id}`);
    } catch (err) {
      setError((err as Error).message || 'The conversation did not open. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <button type="button" onClick={start} disabled={busy || status === 'loading'} className="btn-primary w-full">
        {busy ? 'Opening' : label}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
