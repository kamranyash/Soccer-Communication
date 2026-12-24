'use client';

import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import PageHeader from '@/components/PageHeader';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <PageHeader title="This page didn’t load" photo="ball" />
      <div className="page relative z-10 -mt-24">
        <EmptyState
          title="Something on our side failed"
          action={
            <>
              <button type="button" onClick={reset} className="btn-primary">Try again</button>
              <Link href="/contact" className="btn-outline">Contact us</Link>
            </>
          }
        >
          Try again, and if it keeps happening, let us know.
        </EmptyState>
      </div>
    </>
  );
}
