import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { parentHasTo } from '@/lib/age';
import { safePath } from '@/lib/format';
import { POSITION_NAMES } from '@/lib/options';
import { getSession } from '@/lib/session';
import { roleFrom } from '@/lib/roles';
import WelcomeForm from './WelcomeForm';

export const metadata: Metadata = { title: 'Finish signing up', robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string; role?: string; position?: string }> };

/** Everyone lands here after Google. Only people without a role yet see the form. */
export default async function WelcomePage({ searchParams }: Props) {
  const asked = await searchParams;
  const next = safePath(typeof asked.next === 'string' ? asked.next : null, '/home');
  const session = await getSession();
  if (!session?.user) redirect('/auth/signin');
  // The owner can look after the site without being a player, parent or coach on it.
  const isOwnersPage = /^\/(admin|numbers)(\/|$)/.test(next);
  if (session.user.role !== 'VISITOR' || isOwnersPage) redirect(next);

  const [firstName = '', ...rest] = session.user.name?.trim().split(/\s+/) ?? [];
  return (
    <WelcomeForm
      next={next}
      firstName={firstName}
      lastName={rest.join(' ')}
      initialRole={(await parentHasTo()) ? 'PARENT' : roleFrom(asked.role)}
      initialPosition={POSITION_NAMES.find((p) => p === asked.position) ?? ''}
    />
  );
}
