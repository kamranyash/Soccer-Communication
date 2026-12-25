'use client';

import { useState } from 'react';
import { leave } from '@/hooks/useMe';

export default function SignOut() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        leave().catch(() => setBusy(false));
      }}
      className="btn-outline"
    >
      {busy ? 'Signing out' : 'Sign out'}
    </button>
  );
}
