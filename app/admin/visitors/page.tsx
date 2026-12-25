import AdminPage from '@/components/admin/AdminPage';
import VisitorNumbers from '@/components/admin/VisitorNumbers';
import { adminMetadata, requireAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export const generateMetadata = adminMetadata('Visitors');

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  return (
    <AdminPage tab="/admin/visitors">
      <VisitorNumbers path="/admin/visitors" days={(await searchParams).days} title={<h2 className="text-heading">Visitors</h2>} />
    </AdminPage>
  );
}
