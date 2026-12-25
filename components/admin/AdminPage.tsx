import Link from 'next/link';
import { SkipThisDevice } from '@/components/Counter';
import { Icon } from './parts';

const TABS = [
  { href: '/admin', label: 'Overview', icon: 'overview' },
  { href: '/admin/users', label: 'Users', icon: 'users' },
  { href: '/admin/posts', label: 'Posts', icon: 'posts' },
  { href: '/admin/visitors', label: 'Visitors', icon: 'visitors' },
  { href: '/admin/reports', label: 'Reports', icon: 'reports' },
] as const;

/** The frame around every admin page. Each page still has to call requireAdmin itself. */
export default function AdminPage({ tab, children }: { tab: (typeof TABS)[number]['href']; children: React.ReactNode }) {
  return (
    <div className="bg-socal-mist">
      <div className="page pb-16 pt-7 sm:pt-10">
        <SkipThisDevice />
        <div className="mb-5 flex flex-col gap-4 sm:mb-7 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-title">Admin</h1>
          <nav aria-label="Admin" className="card grid grid-cols-[repeat(5,auto)] p-1 sm:flex sm:self-start sm:gap-1 lg:self-auto">
            {TABS.map(({ href, label, icon }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={href === tab ? 'page' : undefined}
                className="flex flex-col items-center gap-1 rounded-lg px-0.5 py-2 text-[0.8125rem] font-semibold leading-tight text-socal-slate hover:bg-socal-mist hover:text-socal-ink aria-[current=page]:bg-socal-blue aria-[current=page]:text-white sm:flex-row sm:gap-2 sm:px-4 sm:text-base"
              >
                <Icon name={icon} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}
