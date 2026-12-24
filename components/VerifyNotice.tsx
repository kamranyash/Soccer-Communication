'use client';

import { useState } from 'react';
import Notice from './Notice';

export default function VerifyNotice({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ text: string; done: boolean } | null>(null);
  const [sending, setSending] = useState(false);

  const resend = async () => {
    setSending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', { method: 'POST' });
      const data = await res.json();
      setState({ text: data.message || data.error, done: res.ok });
    } catch {
      setState({ text: 'No connection. Check your internet and try again.', done: false });
    } finally {
      setSending(false);
    }
  };

  return (
    <Notice>
      <p className="font-medium">{children}</p>
      {state && <p className="mt-1">{state.text}</p>}
      {!state?.done && (
        <button type="button" onClick={resend} disabled={sending} className="link mt-1">
          {sending ? 'Sending' : 'Send the link again'}
        </button>
      )}
    </Notice>
  );
}
