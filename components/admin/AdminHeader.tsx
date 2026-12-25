import Link from 'next/link';
import { SkipThisDevice } from '@/components/Counter';

const TABS = [
  { href: '/admin', label: 'Sign-ups' },
  { href: '/admin/visitors', label: 'Visitors' },
];

export default function AdminHeader({ current }: { current: string }) {
  return (
    <>
      <SkipThisDevice />
      <h1 className="text-title">Admin</h1>
      <nav aria-label="Admin" className="mb-9 mt-5 border-b border-socal-line">
        <ul className="-mb-px flex gap-x-9">
          {TABS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={href === current ? 'page' : undefined}
                className="block border-b-[3px] border-transparent py-3 font-semibold text-socal-slate hover:text-socal-ink aria-[current=page]:border-socal-blue aria-[current=page]:text-socal-ink"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
