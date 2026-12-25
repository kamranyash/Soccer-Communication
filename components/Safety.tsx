'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SelectField, TextArea } from './Field';
import Notice from './Notice';
import { REPORT_REASONS } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

/** Block and report, for another member's profile or a conversation with them. */
export default function Safety({
  userId,
  name,
  blocked,
  conversationId,
  className = '',
}: {
  userId: string;
  name: string;
  /** The reader already blocked them. */
  blocked: boolean;
  conversationId?: string;
  className?: string;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await work();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleBlock = async () => {
    const ask = `Block ${name}? Neither of you will be able to message the other, from any profile on your accounts. We don’t tell them.`;
    if (!blocked && !confirm(ask)) return;
    if (await run(() => sendJson('/api/blocks', blocked ? 'DELETE' : 'POST', { userId }))) router.refresh();
  };

  const report = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const answers = formValues(e.currentTarget);
    if (await run(() => sendJson('/api/reports', 'POST', { userId, conversationId, ...answers }))) setSent(true);
  };

  const open = () => {
    setSent(false);
    setError('');
    dialog.current?.showModal();
  };

  const isOpen = !!dialog.current?.open;
  return (
    <div className={className}>
      <div className="flex gap-5 text-[0.9375rem]">
        <button type="button" onClick={toggleBlock} disabled={busy} className="link">
          {blocked ? 'Unblock' : 'Block'}
        </button>
        <button type="button" onClick={open} className="link">
          Report
        </button>
      </div>
      {error && !isOpen && (
        <div className="mt-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby={`report-${userId}`}
        className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-2xl bg-white p-5 text-socal-ink shadow-card backdrop:bg-socal-night/60 sm:p-7"
      >
        <h2 id={`report-${userId}`} className="text-heading [overflow-wrap:anywhere]">
          {sent ? 'Report sent' : `Report ${name}`}
        </h2>
        {sent ? (
          <>
            <p className="mt-3">Thank you. We’ll look into it. {blocked ? 'They can’t message you.' : 'You can also block them, so they can’t message you.'}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!blocked && (
                <button type="button" onClick={toggleBlock} disabled={busy} className="btn-danger">
                  Block them
                </button>
              )}
              <button type="button" onClick={() => dialog.current?.close()} className="btn-outline">
                Close
              </button>
            </div>
          </>
        ) : (
          <form method="post" onSubmit={report} className="mt-3 space-y-5">
            <p>
              This goes to the people who run the site. {conversationId ? 'We don’t see your messages, so tell us what was said.' : 'They aren’t told who sent it.'}{' '}
              If anyone is in danger, call 911 first.
            </p>
            <SelectField label="What’s wrong?" name="why" options={REPORT_REASONS} placeholder="Choose one" required defaultValue="" />
            <TextArea label="What happened?" name="details" rows={4} maxLength={2000} />
            {error && <Notice tone="error">{error}</Notice>}
            <div className="flex gap-3">
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? 'Sending' : 'Send report'}
              </button>
              <button type="button" onClick={() => dialog.current?.close()} className="btn-outline">
                Cancel
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
