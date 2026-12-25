import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { SkipThisDevice } from '@/components/Counter';
import VisitorNumbers from '@/components/admin/VisitorNumbers';
import { unlockAdmin } from '@/lib/admin';
import { isKey } from '@/lib/tally';

export const dynamic = 'force-dynamic';

// The key is in the address, so it must not leave with a click to another site.
export const metadata: Metadata = {
  title: 'Visitors',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = { params: { key: string }; searchParams: { days?: string } };

/** The owner's private link: visitor numbers for whoever has it, and the way into /admin for the owner. */
export default async function NumbersPage({ params, searchParams }: Props) {
  if (!isKey(params.key)) notFound();
  if (await unlockAdmin(params.key)) redirect('/admin');
  const path = `/numbers/${params.key}`;

  return (
    <div className="page pb-16 pt-9 sm:pt-14">
      <SkipThisDevice />
      <p className="mb-8 rounded-lg bg-socal-mist px-5 py-4">
        Sign in with your admin email, then open this link again to see who signed up.{' '}
        <Link href={`/auth/signin?next=${encodeURIComponent(path)}`} className="link">
          Sign in
        </Link>
      </p>
      <VisitorNumbers path={path} days={searchParams.days} title={<h1 className="text-title">Visitors</h1>} />
    </div>
  );
}
