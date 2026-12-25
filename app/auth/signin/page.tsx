import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { googleReady } from '@/lib/auth';
import { safePath } from '@/lib/format';
import { getSession } from '@/lib/session';
import SignInForm from './SignInForm';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: true },
};

export default async function SignInPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safePath(typeof searchParams.next === 'string' ? searchParams.next : null, '/profile');
  if (await getSession()) redirect(next);
  return <SignInForm next={next} google={googleReady} failed={!!searchParams.error} />;
}
