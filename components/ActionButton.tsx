'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Notice from './Notice';
import { sendJson } from '@/lib/submit';

/** A button that does one thing on the server, then shows the page as it is now. */
export default function ActionButton({
  url,
  method = 'POST',
  body,
  label,
  busyLabel,
  ask,
  goTo,
  className = 'btn-primary w-full',
}: {
  url: string;
  method?: 'POST' | 'DELETE';
  body?: unknown;
  label: string;
  busyLabel: string;
  /** Checked with the person first. */
  ask?: string;
  /** Where to go afterwards, when this page won't exist anymore. */
  goTo?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    if (ask && !confirm(ask)) return;
    setBusy(true);
    setError('');
    try {
      await sendJson(url, method, body);
      if (goTo) router.push(goTo);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <button type="button" onClick={run} disabled={busy} className={className}>
        {busy ? busyLabel : label}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
