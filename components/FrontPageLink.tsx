'use client';

import Link from 'next/link';
import useMe from '@/hooks/useMe';

/** The logo takes members to their own home page, so this is their way to the front page. */
export default function FrontPageLink({ className }: { className: string }) {
  const { me } = useMe();
  if (!me) return null;
  return (
    <li>
      <Link href="/" className={className}>
        About the site
      </Link>
    </li>
  );
}
