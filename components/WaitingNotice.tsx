import Link from 'next/link';
import Notice from './Notice';

/** For coaches the owner hasn't approved yet, wherever there would be players. */
export default function WaitingNotice({ children }: { children?: React.ReactNode }) {
  return (
    <Notice>
      <p className="font-medium">We check every new coach before they can see or message players.</p>
      <p className="mt-1">
        {children ?? 'You can already post tryouts, set up scrimmages and message other coaches.'} It helps if your{' '}
        <Link href="/profile" className="link">
          profile
        </Link>{' '}
        has your full name, club and team.
      </p>
    </Notice>
  );
}
