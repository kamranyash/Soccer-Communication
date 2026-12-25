'use client';

import { useState } from 'react';
import { TextField } from './Field';
import Notice from './Notice';

/** A delete button that only works after typing DELETE. */
export default function ConfirmDelete({ text, remove }: { text: string; remove: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await remove();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="max-w-[60ch] text-socal-slate">{text}</p>
      {open ? (
        <form onSubmit={submit} className="mt-5 max-w-sm space-y-4">
          <TextField
            label="Type DELETE to confirm"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
          />
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex gap-3">
            <button type="submit" disabled={busy || typed !== 'DELETE'} className="btn-danger">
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
