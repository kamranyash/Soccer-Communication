'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Child } from 'next-auth';
import Face from '@/components/Face';
import Notice from '@/components/Notice';
import { sendJson } from '@/lib/submit';
import Section from '../Section';

/** The children on a parent's account, and taking one off it. */
export default function Children({ kids }: { kids: Child[] }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const remove = async ({ id, name }: Child) => {
    if (!confirm(`Remove ${name}? This deletes ${name}’s profile, photo, clips, games and messages for good. It can’t be undone.`)) return;
    setBusy(id);
    setError('');
    try {
      await sendJson(`/api/children/${id}`, 'DELETE');
      // A full load, because the page may have been about this child.
      window.location.assign(kids.length > 1 ? '/profile/account' : '/profile/add-child');
    } catch (err) {
      setError((err as Error).message);
      setBusy('');
    }
  };

  return (
    <Section title="Your children" note="Each has their own profile, games and messages. Only you can sign in to them.">
      <ul className="divide-y divide-socal-line border-y border-socal-line">
        {kids.map((kid) => (
          <li key={kid.id} className="flex items-center gap-4 py-3">
            <Face photoUrl={kid.photoUrl} isCoach={false} position={kid.position} region={kid.region} className="h-11 w-11" />
            <span className="min-w-0 flex-1 truncate font-semibold">{kid.name}</span>
            <button
              type="button"
              onClick={() => remove(kid)}
              disabled={!!busy}
              aria-label={`Remove ${kid.name}`}
              className="py-2 font-semibold text-socal-red hover:underline"
            >
              {busy === kid.id ? 'Removing' : 'Remove'}
            </button>
          </li>
        ))}
      </ul>
      {error && <Notice tone="error">{error}</Notice>}
      <Link href="/profile/add-child" className="btn-outline">
        Add a child
      </Link>
    </Section>
  );
}
