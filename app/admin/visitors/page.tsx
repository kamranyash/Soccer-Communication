import type { Metadata } from 'next';
import AdminPage from '@/components/admin/AdminPage';
import VisitorNumbers from '@/components/admin/VisitorNumbers';
import { requireAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Visitors', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function VisitorsPage({ searchParams }: { searchParams: { days?: string } }) {
  await requireAdmin('/admin/visitors');
  return (
    <AdminPage tab="/admin/visitors">
      <VisitorNumbers path="/admin/visitors" days={searchParams.days} title={<h2 className="text-heading">Visitors</h2>} />
    </AdminPage>
  );
}
