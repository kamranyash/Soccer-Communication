'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import useMe from '@/hooks/useMe';
import Disc from './Disc';
import Logo from './Logo';

const TRYOUTS = { href: '/posts', label: 'Tryouts' };
const TOURNAMENTS = { href: '/tournaments', label: 'Tournaments' };
const SCRIMMAGES = { href: '/scrimmages', label: 'Scrimmages' };
const PICKUP = { href: '/pickup', label: 'Pickup' };
const PLAYERS = { href: '/players', label: 'Players' };
const COACHES = { href: '/coaches', label: 'Coaches' };
const ADMIN = { href: '/admin', label: 'Admin' };

/** Coaches look for players and players look for coaches, so each only gets the other. A parent counts as the child they have open. */
function linksFor(role?: string) {
  if (role === 'COACH') return [TRYOUTS, TOURNAMENTS, SCRIMMAGES, PICKUP, PLAYERS];
  if (role === 'PLAYER') return [TRYOUTS, TOURNAMENTS, PICKUP, COACHES];
  if (role === 'PARENT') return [TRYOUTS, TOURNAMENTS, PICKUP, { href: '/profile/add-child', label: 'Add your child' }];
  // Came in with Google and hasn't said which yet.
  if (role === 'VISITOR') return [TRYOUTS, TOURNAMENTS, PICKUP, { href: '/auth/welcome', label: 'Finish signing up' }];
  return [TRYOUTS, TOURNAMENTS, PICKUP, PLAYERS, COACHES];
}

export default function Navbar() {
  const { me, waiting, unread } = useMe();
  // The ready-made pages under /open are the same pages.
  const pathname = usePathname().replace(/^\/open\//, '/');
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const links = [...linksFor(me?.role), ...(me?.admin ? [ADMIN] : [])];
  const menu = waiting ? 'visitor' : undefined;

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) || (href === '/posts' && pathname.startsWith('/tryouts/'));

  const renderLink = (link: { href: string; label: string }, className: string) => (
    <Link key={link.href} href={link.href} prefetch={link === ADMIN ? false : undefined} aria-current={isCurrent(link.href) ? 'page' : undefined} className={className}>
      {link.label}
    </Link>
  );

  const label = me ? 'Your profile' : 'Sign in';

  return (
    <header className="on-dark sticky top-0 z-30 bg-socal-night text-white">
      <nav aria-label="Main" className="px-5 sm:px-8 lg:px-10">
        <div className="flex h-[var(--header)] items-center">
          <Link href={me && me.role !== 'VISITOR' ? '/home' : '/'} className="mr-auto shrink-0 origin-left scale-[0.92] lg:scale-100">
            <Logo />
          </Link>

          <div data-menu={menu} className="hidden h-full items-center gap-7 lg:flex xl:gap-10">
            {links.map((link) =>
              renderLink(
                link,
                'relative flex h-full items-center font-medium text-white/85 after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-socal-bib after:transition-transform hover:text-white aria-[current=page]:text-white aria-[current=page]:after:scale-x-100'
              )
            )}
            {!me && (
              <Link href="/auth/signup" className="btn-bib">
                Sign up free
              </Link>
            )}
          </div>

          <Link
            data-menu={menu}
            href={!me ? '/auth/signin' : me.role === 'VISITOR' ? '/auth/welcome' : '/profile'}
            aria-label={unread > 0 ? `${label}, ${unread} unread ${unread === 1 ? 'message' : 'messages'}` : label}
            title={label}
            aria-current={me && isCurrent('/profile') ? 'page' : undefined}
            className="relative ml-4 shrink-0 rounded-full ring-2 ring-white/35 transition hover:ring-socal-bib aria-[current=page]:ring-socal-bib lg:ml-7 xl:ml-8"
          >
            {me ? <Disc size="nav" photoUrl={me.photoUrl} initials={me.initials} /> : <Nobody />}
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-socal-night bg-socal-red px-1 text-[0.6875rem] font-bold leading-none text-white"
              >
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="-mr-2 ml-2 inline-flex h-11 w-11 items-center justify-center rounded-md lg:hidden"
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d={open ? 'M6 18 18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
          </button>
        </div>

        <div id="mobile-menu" hidden={!open} className="border-t border-white/15 pb-6 pt-3 lg:hidden">
          {links.map((link) =>
            renderLink(link, 'flex min-h-[3.25rem] items-center text-lg font-medium aria-[current=page]:text-socal-bib')
          )}
          {!me && (
            <Link href="/auth/signup" className="btn-bib mt-4 w-full">
              Sign up free
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

/** Where a face goes once someone signs in. */
function Nobody() {
  return (
    <svg viewBox="0 0 44 44" className="block h-10 w-10 rounded-full bg-[#24376F] lg:h-11 lg:w-11" fill="#fff" aria-hidden="true">
      <circle cx="22" cy="17" r="7" />
      <path d="M22 27c-8 0-13.5 4.6-15 11.5A22 22 0 0 0 22 44a22 22 0 0 0 15-5.5C35.5 31.6 30 27 22 27Z" />
    </svg>
  );
}
