'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Notice from '@/components/Notice';
import { sendJson } from '@/lib/submit';

type Props = { id: string; email: string; isAdmin: boolean; isVerified: boolean };

/** Makes someone an admin or takes it back, and asks once more before either. */
export default function AdminSwitch({ id, email, isAdmin, isVerified }: Props) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await sendJson(`/api/admin/users/${id}`, 'PATCH', { admin: !isAdmin });
      setAsking(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };

  return (
    <div>
      <p className="max-w-[60ch] text-socal-slate [overflow-wrap:anywhere]">
        {isAdmin
          ? `${email} can open these pages. Removing that keeps their account.`
          : isVerified
            ? `Lets ${email} open these pages, see everyone’s contact details, approve coaches, delete accounts and add other admins. If they coach, they can see and message players too.`
            : 'They have to verify their email before you can make them an admin.'}
      </p>
      {error && (
        <div className="mt-4 max-w-sm">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {(isAdmin || isVerified) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {asking ? (
            <>
              {/* Cancel takes the place of the button just pressed, so a double click can't confirm. */}
              <button key="no" type="button" disabled={busy} onClick={() => setAsking(false)} className="btn-outline">
                Cancel
              </button>
              <button key="yes" type="button" disabled={busy} onClick={save} className={isAdmin ? 'btn-danger' : 'btn-primary'}>
                {busy ? 'Saving' : isAdmin ? 'Yes, remove admin' : 'Yes, make admin'}
              </button>
            </>
          ) : (
            <button key="ask" type="button" onClick={() => setAsking(true)} className="btn-outline">
              {isAdmin ? 'Remove admin' : 'Make admin'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
