'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import useUnread from '@/hooks/useUnread';
import Logo from './Logo';

const TRYOUTS = { href: '/posts', label: 'Tryouts' };
const PICKUP = { href: '/pickup', label: 'Pickup' };
const PLAYERS = { href: '/players', label: 'Players' };
const COACHES = { href: '/coaches', label: 'Coaches' };
const MINE = [
  { href: '/messages', label: 'Messages' },
  { href: '/profile', label: 'Profile' },
];

/** Coaches look for players and players look for coaches, so each only gets the other. */
function linksFor(role?: string) {
  if (role === 'COACH') return [TRYOUTS, { href: '/scrimmages', label: 'Scrimmages' }, PICKUP, PLAYERS, ...MINE];
  if (role === 'PLAYER') return [TRYOUTS, PICKUP, COACHES, ...MINE];
  // Came in with Google and hasn't said which yet.
  if (role === 'VISITOR') return [TRYOUTS, PICKUP, { href: '/auth/welcome', label: 'Finish signing up' }];
  return [TRYOUTS, PICKUP, PLAYERS, COACHES];
}

function UnreadBadge({ count }: { count: number }) {
  if (count < 1) return null;
  return (
    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-socal-red px-1.5 text-xs font-semibold text-white">
      {count > 99 ? '99+' : count}
      <span className="sr-only"> unread</span>
    </span>
  );
}

export default function Navbar() {
  const { data: session, status } = useSession();
  const unread = useUnread(status === 'authenticated');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const links = linksFor(session?.user.role);

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) || (href === '/posts' && pathname.startsWith('/tryouts/'));

  const renderLink = (link: { href: string; label: string }, className: string) => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={isCurrent(link.href) ? 'page' : undefined}
      className={className}
    >
      {link.label}
      {link.href === '/messages' && <UnreadBadge count={unread} />}
    </Link>
  );

  return (
    <header className="on-dark sticky top-0 z-30 bg-socal-night text-white">
      <nav aria-label="Main" className="page">
        <div className="flex h-16 items-center justify-between gap-6">
          <Link href="/" className="shrink-0">
            <Logo />
          </Link>

          {/* Hidden while the session loads, so nobody sees the other side's links first. */}
          <div className={`hidden items-center gap-1 lg:flex ${status === 'loading' ? 'invisible' : ''}`}>
            {links.map((link) =>
              renderLink(
                link,
                'inline-flex items-center rounded-md px-3 py-2 font-medium text-white/85 hover:text-white aria-[current=page]:text-socal-bib'
              )
            )}
            <div className="ml-3 flex items-center gap-2">
              {session ? (
                <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="btn-ghost">
                  Sign out
                </button>
              ) : (
                <>
                  <Link href="/auth/signin" className="btn-ghost">
                    Sign in
                  </Link>
                  <Link href="/auth/signup" className="btn-bib">
                    Sign up free
                  </Link>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md lg:hidden"
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d={open ? 'M6 18 18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
            {!open && unread > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-socal-night bg-socal-red" />
            )}
          </button>
        </div>

        <div id="mobile-menu" hidden={!open} className="border-t border-white/15 pb-5 pt-2 lg:hidden">
          {links.map((link) =>
            renderLink(link, 'flex items-center py-3 text-lg font-medium aria-[current=page]:text-socal-bib')
          )}
          {session ? (
            <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="btn-ghost mt-3 w-full">
              Sign out
            </button>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link href="/auth/signin" className="btn-ghost">
                Sign in
              </Link>
              <Link href="/auth/signup" className="btn-bib">
                Sign up free
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
