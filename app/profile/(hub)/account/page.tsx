import type { Metadata } from 'next';
import Link from 'next/link';
import VerifyNotice from '@/components/VerifyNotice';
import { requireUser } from '@/lib/session';
import Section from '../Section';
import Children from './Children';
import DeleteAccount from './DeleteAccount';
import SignOut from './SignOut';

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser('/profile/account');
  return (
    <div className="space-y-10">
      <Section title="Sign-in" note={`Only you see this. It isn’t on ${user.children ? 'any' : 'your'} profile.`}>
        <dl className="grid gap-5 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-socal-slate">Email</dt>
            <dd className="font-semibold [overflow-wrap:anywhere]">{user.email}</dd>
          </div>
          <div>
            <dt className="text-socal-slate">Password</dt>
            <dd>
              <Link href="/auth/forgot-password" className="link">
                Get a link to change it
              </Link>
            </dd>
          </div>
        </dl>
        {!user.emailVerified && <VerifyNotice>Your email isn’t verified yet.</VerifyNotice>}
        <SignOut />
      </Section>
      {user.children && <Children kids={user.children} />}
      <Section title="Delete account" note="This can’t be undone.">
        <DeleteAccount parent={!!user.children} />
      </Section>
    </div>
  );
}
