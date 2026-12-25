import type { Metadata } from 'next';
import AdminHeader from '@/components/admin/AdminHeader';
import VisitorNumbers from '@/components/admin/VisitorNumbers';
import { requireAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Visitors', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function AdminVisitorsPage({ searchParams }: { searchParams: { days?: string } }) {
  await requireAdmin('/admin/visitors');
  return (
    <div className="page pb-16 pt-9 sm:pt-14">
      <AdminHeader current="/admin/visitors" />
      <VisitorNumbers path="/admin/visitors" days={searchParams.days} title={<h2 className="text-heading">Visitors</h2>} />
    </div>
  );
}
