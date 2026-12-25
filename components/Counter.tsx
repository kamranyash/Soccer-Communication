'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/** Set by the numbers page, so the people who run the site don't count themselves. */
const SKIP_KEY = 'nocount';

export function SkipThisDevice() {
  useEffect(() => localStorage.setItem(SKIP_KEY, '1'), []);
  return null;
}

/** Where this visit came from, or null when it isn't a new one: a reload, or someone already on the site. */
function newVisit() {
  const [load] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (load && load.type !== 'navigate') return null;
  let host = '';
  try {
    host = new URL(document.referrer).hostname;
  } catch {}
  // Google's sign-in page sends people back here in the middle of a visit.
  if (host === location.hostname || host === 'accounts.google.com') return null;
  const tag = new URLSearchParams(location.search).get('utm_source') ?? '';
  return { host, tag: tag.slice(0, 40), phone: window.innerWidth < 768 };
}

/** Tells the server a page was opened. No cookies, no ID, nothing about who. See lib/tally.ts. */
export default function Counter() {
  const path = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (last.current === path) return;
    const first = last.current === null;
    last.current = path;
    const send = () => {
      try {
        if (navigator.webdriver || localStorage.getItem(SKIP_KEY)) return;
      } catch {}
      const visit = first ? newVisit() : null;
      navigator.sendBeacon?.('/api/count', JSON.stringify({ path, ...(visit && { visit }) }));
    };
    // Browsers sometimes open a page ahead of a click that never comes.
    if ((document as { prerendering?: boolean }).prerendering) {
      document.addEventListener('prerenderingchange', send, { once: true });
    } else {
      send();
    }
  }, [path]);

  return null;
}
