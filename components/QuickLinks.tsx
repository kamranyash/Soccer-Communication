'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';

/** The page on this site that a link under the pointer opens, unless it's the one already showing. */
function pageUnder(event: Event) {
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  if (!link || link.origin !== location.origin || link.target || link.pathname.startsWith('/api/')) return null;
  if (link.pathname === location.pathname && link.search === location.search) return null;
  return link.pathname + link.search;
}

/**
 * Starts loading a page when someone reaches for its link, so it's usually there by
 * the time they click. If it isn't, a bar shows that the click worked.
 */
export default function QuickLinks() {
  const router = useRouter();
  const here = `${usePathname()}?${useSearchParams()}`;
  const [opening, setOpening] = useState(false);
  const asked = useRef(new Map<string, number>());

  useEffect(() => setOpening(false), [here]);

  useEffect(() => {
    if (!opening) return;
    const giveUp = setTimeout(() => setOpening(false), 10_000);
    return () => clearTimeout(giveUp);
  }, [opening]);

  useEffect(() => {
    let resting: ReturnType<typeof setTimeout>;
    const load = (page: string) => {
      if (Date.now() - (asked.current.get(page) ?? 0) < 25_000) return;
      asked.current.set(page, Date.now());
      router.prefetch(page, { kind: PrefetchKind.FULL });
    };
    const over = (event: PointerEvent) => {
      clearTimeout(resting);
      const page = event.pointerType === 'mouse' && pageUnder(event);
      // Long enough to skip links the pointer only passes over.
      if (page) resting = setTimeout(load, 60, page);
    };
    const down = (event: PointerEvent) => {
      const page = pageUnder(event);
      if (page) load(page);
    };
    const click = (event: MouseEvent) => {
      // Next's links cancel the browser's own page load. Anything else isn't ours to announce.
      if (event.defaultPrevented && pageUnder(event)) setOpening(true);
    };
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('click', click);
    return () => {
      clearTimeout(resting);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('click', click);
    };
  }, [router]);

  return opening ? <div role="progressbar" aria-label="Opening page" className="opening fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-socal-bib" /> : null;
}
