import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { EmptyState } from '@/components/list-parts';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <>
      <PageHeader title="This page isn’t here" photo="ball" />
      <div className="page relative z-10 -mt-24">
      <EmptyState
        title="Try one of these instead"
        action={
          <>
            <Link href="/posts" className="btn-primary">See tryouts</Link>
            <Link href="/coaches" className="btn-outline">Browse coaches</Link>
          </>
        }
      >
        The post or profile may have been taken down, or the link is incomplete.
      </EmptyState>
      </div>
    </>
  );
}
