import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PARENT_SIGNS_UP, parentHasTo } from '@/lib/age';
import { openGraph } from '@/lib/metadata';
import { POSITION_NAMES } from '@/lib/options';
import { getSession } from '@/lib/session';
import { roleFrom } from '@/lib/roles';
import SignUpForm from './SignUpForm';

const title = 'Create a Free Player or Coach Profile';
const description =
  'Join SoCal Open Roster free. Players get a profile coaches can search, parents can sign up their kids, and coaches can post tryouts and guest spots.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/auth/signup' },
  openGraph: openGraph({ title, description, url: '/auth/signup' }),
};

type Props = { searchParams: Promise<{ role?: string; position?: string }> };

export default async function SignUpPage({ searchParams }: Props) {
  const asked = await searchParams;
  if (await getSession()) redirect('/home');
  const position = POSITION_NAMES.find((p) => p === asked.position) ?? '';
  const needsParent = await parentHasTo();
  return (
    <SignUpForm
      initialRole={needsParent ? 'PARENT' : roleFrom(asked.role)}
      initialPosition={position}
      needsParent={needsParent ? PARENT_SIGNS_UP : undefined}
    />
  );
}
