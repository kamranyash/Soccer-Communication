'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TextArea } from './Field';
import Notice from './Notice';
import { formValues, sendJson } from '@/lib/submit';

/** The first message to the other coach, ready to send or change. */
export default function AskToPlay({ id, draft }: { id: string; draft: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await sendJson(`/api/scrimmages/${id}/ask`, 'POST', formValues(e.currentTarget));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <TextArea label="Message to the coach" name="message" rows={6} maxLength={2000} required defaultValue={draft} />
      {error && <Notice tone="error">{error}</Notice>}
      <button type="submit" disabled={busy} className="btn-primary w-full">
        {busy ? 'Sending' : 'Ask to play'}
      </button>
    </form>
  );
}
