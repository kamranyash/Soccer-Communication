'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import useMe from '@/hooks/useMe';
import Notice from './Notice';

export default function VerifyNotice({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ text: string; done: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const { me } = useMe();
  const pathname = usePathname();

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

  // Google has already verified this one. What's missing is player, parent or coach.
  if (me?.role === 'VISITOR') {
    return (
      <Notice>
        <p className="font-medium">Tell us if you’re a player, a parent or a coach to see everything here.</p>
        <Link href={`/auth/welcome?next=${encodeURIComponent(pathname)}`} className="link mt-1 inline-block">
          Finish signing up
        </Link>
      </Notice>
    );
  }

  if (me?.role === 'PARENT') {
    return (
      <Notice>
        <p className="font-medium">Add your child to see everything here.</p>
        <Link href={`/profile/add-child?next=${encodeURIComponent(pathname)}`} className="link mt-1 inline-block">
          Add your child
        </Link>
      </Notice>
    );
  }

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
