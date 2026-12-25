'use client';

import { useEffect, useState } from 'react';

/**
 * Sends a form once the page can handle it. Pressed any earlier, the browser would send the form
 * itself, and put what was typed in the address.
 */
export default function SubmitButton({
  busy,
  busyLabel,
  className = 'btn-primary w-full',
  children,
}: {
  busy: boolean;
  busyLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <button type="submit" disabled={!ready || busy} className={`${className} ${ready ? '' : '!cursor-pointer !opacity-100'}`}>
      {busy ? busyLabel : children}
    </button>
  );
}
