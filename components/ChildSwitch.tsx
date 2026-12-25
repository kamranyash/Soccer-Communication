'use client';

import Link from 'next/link';
import type { Child } from 'next-auth';
import { useAccount } from '@/hooks/useMe';
import useOpenChild from '@/hooks/useOpenChild';
import Face from './Face';

/** A parent's children side by side, on the navy or photo at the top of a page. */
export default function ChildSwitch({ kids, current }: { kids: Child[]; current: string }) {
  const { open, opening, error } = useOpenChild(current);
  const unreadBy = useAccount()?.unreadBy;
  const shown = opening ?? current;

  return (
    <div data-child={current} className="on-dark">
      {/* One row on phones, which slides sideways once there are more children than fit. */}
      <ul
        aria-label="Your children"
        className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {kids.map((kid) => {
          const unread = (kid.id !== shown && unreadBy?.[kid.id]) || 0;
          return (
            <li key={kid.id} className="shrink-0">
              <button
                type="button"
                data-leaves
                onClick={() => open(kid.id)}
                disabled={!!opening}
                aria-current={kid.id === shown ? 'true' : undefined}
                className="flex h-11 max-w-[13rem] items-center gap-2 rounded-lg bg-socal-night/80 pl-1.5 pr-3.5 font-semibold text-white ring-1 ring-inset ring-white/35 transition-colors hover:ring-white aria-[current=true]:bg-white aria-[current=true]:text-socal-ink aria-[current=true]:ring-white"
              >
                <Face photoUrl={kid.photoUrl} isCoach={false} position={kid.position} region={kid.region} className="h-8 w-8" />
                <span className="truncate">{kid.name}</span>
                {unread > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-socal-red px-1.5 text-xs font-bold text-white">
                    {unread > 9 ? '9+' : unread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
        <li className="shrink-0">
          <Link
            href="/profile/add-child"
            prefetch={false}
            aria-label="Add a child"
            className="flex h-11 items-center gap-1.5 rounded-lg bg-socal-night/80 px-3.5 font-semibold text-white hover:underline"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M8 2v12M2 8h12" />
            </svg>
            <span>
              Add<span className="hidden sm:inline"> a child</span>
            </span>
          </Link>
        </li>
      </ul>
      {error && <p role="alert" className="mt-2 font-semibold text-white">{error}</p>}
    </div>
  );
}
