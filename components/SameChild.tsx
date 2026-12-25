'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

/** When a parent opened another child in a different tab, loads this page again for that child. */
export default function SameChild() {
  const id = useSession().data?.user?.id;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // A conversation stays with the child it's about.
    const shown = document.querySelector<HTMLElement>('[data-child]:not([data-fixed])')?.dataset.child;
    // Not while there are changes to lose. They still save to the child they were made for, and this
    // runs again on the next page.
    if (id && shown && shown !== id && !document.querySelector('[data-unsaved]')) router.refresh();
  }, [id, pathname, router]);

  return null;
}
