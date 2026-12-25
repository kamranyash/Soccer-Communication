'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sendJson } from '@/lib/submit';

export default function DeletePostButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async () => {
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
    setBusy(true);
    setError('');
    try {
      await sendJson(`/api/posts/${id}`, 'DELETE');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        aria-label={`Delete ${title}`}
        className="btn border border-socal-line text-socal-red hover:border-socal-red"
      >
        {busy ? 'Deleting' : 'Delete'}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-socal-red">{error}</p>}
    </div>
  );
}
