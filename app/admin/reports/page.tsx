import AdminPage from '@/components/admin/AdminPage';
import { Choices, Pages, readList, ReportRows } from '@/components/admin/parts';
import { adminMetadata, requireAdmin } from '@/lib/admin';
import { countReports, listReports, REPORTS_PER_PAGE } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export const generateMetadata = adminMetadata('Reports');

/** What members told us about each other. */
export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const asked = await searchParams;
  const handled = asked.show === 'handled';
  const { page } = readList(asked);
  const [counts, reports] = await Promise.all([countReports(), listReports({ status: handled ? 'handled' : 'pending', page })]);
  const total = handled ? counts.handled : counts.open;
  const base = handled ? '/admin/reports?show=handled&page=' : '/admin/reports?page=';

  return (
    <AdminPage tab="/admin/reports">
      <Choices
        label="Which reports"
        items={[
          { name: 'Open', href: '/admin/reports', count: counts.open, current: !handled },
          { name: 'Handled', href: '/admin/reports?show=handled', count: counts.handled, current: handled },
        ]}
      />
      <div className="card mt-5">
        {reports.length > 0 ? (
          <ReportRows reports={reports} />
        ) : (
          <p className="p-5 text-socal-slate">{handled ? 'Nothing marked as handled yet.' : 'No open reports.'}</p>
        )}
      </div>
      <Pages page={page} pages={Math.ceil(total / REPORTS_PER_PAGE)} href={(n) => base + n} />
    </AdminPage>
  );
}
