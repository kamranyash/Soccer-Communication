'use client';

import { useState } from 'react';
import { TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import { leave } from '@/hooks/useMe';
import { sendJson } from '@/lib/submit';

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await sendJson('/api/profile/delete', 'DELETE');
      await leave();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="max-w-[60ch] text-socal-slate">
        Removes your profile, photo, posts, games and messages for good. To take a break instead, edit your profile and hide it
        from the directory.
      </p>
      {open ? (
        <form onSubmit={remove} className="mt-5 max-w-sm space-y-4">
          <TextField
            label="Type DELETE to confirm"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
          />
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex gap-3">
            <button type="submit" disabled={busy || text !== 'DELETE'} className="btn-danger">
              {busy ? 'Deleting' : 'Delete account'}
            </button>
            <button type="button" disabled={busy} onClick={() => setOpen(false)} className="btn-outline">
              Keep it
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn mt-4 border border-socal-line text-socal-red hover:border-socal-red"
        >
          Delete account
        </button>
      )}
    </div>
  );
}
