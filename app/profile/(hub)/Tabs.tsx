'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from '@/hooks/useMe';

export default function Tabs({ isCoach, child }: { isCoach: boolean; child?: string }) {
  const pathname = usePathname();
  const account = useAccount();
  const unread = (child ? account?.unreadBy?.[child] : account?.unread) ?? 0;
  const tabs = [
    { href: '/profile', label: 'Edit profile' },
    { href: '/profile/messages', label: 'Messages', count: unread },
    { href: '/profile/posts', label: isCoach ? 'My posts' : child ? 'Games' : 'My games' },
    { href: '/profile/account', label: 'Account' },
  ];
  return (
    <nav aria-label="Your profile" className="mb-8 mt-7 border-b border-socal-line sm:mb-10">
      <ul className="-mb-px flex justify-between gap-x-3 sm:justify-start sm:gap-x-9">
        {tabs.map(({ href, label, count = 0 }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className="flex items-center whitespace-nowrap border-b-[3px] border-transparent py-3 text-[0.9375rem] font-semibold text-socal-slate transition-colors hover:text-socal-ink aria-[current=page]:border-socal-blue aria-[current=page]:text-socal-ink sm:text-base"
            >
              {label}
              {count > 0 && (
                <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-socal-red px-1.5 text-xs font-bold text-white">
                  {count > 99 ? '99+' : count}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
