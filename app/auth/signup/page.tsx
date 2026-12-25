import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { openGraph } from '@/lib/metadata';
import { POSITION_NAMES } from '@/lib/options';
import { googleReady } from '@/lib/auth';
import { getSession } from '@/lib/session';
import SignUpForm from './SignUpForm';

const title = 'Create a Free Player or Coach Profile';
const description =
  'Join SoCal Open Roster free. Players get a profile coaches can search by position. Coaches can post tryouts and guest player spots.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/auth/signup' },
  openGraph: openGraph({ title, description, url: '/auth/signup' }),
};

type Props = { searchParams: { role?: string; position?: string } };

export default async function SignUpPage({ searchParams }: Props) {
  if (await getSession()) redirect('/profile');
  const position = POSITION_NAMES.find((p) => p === searchParams.position) ?? '';
  return (
    <SignUpForm
      initialRole={searchParams.role === 'coach' ? 'COACH' : 'PLAYER'}
      initialPosition={position}
      google={googleReady}
    />
  );
}
