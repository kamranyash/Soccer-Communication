'use client';

import { useState } from 'react';

/** Phones get the share sheet, so a tryout can go straight to a team chat. */
export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href.split(/[?#]/)[0];
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The share sheet was closed.
    }
  };

  return (
    <button type="button" onClick={share} className="btn-outline w-full" aria-live="polite">
      {copied ? 'Link copied' : 'Share this page'}
    </button>
  );
}
