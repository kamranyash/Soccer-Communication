import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { safePath } from '@/lib/format';
import { getSession } from '@/lib/session';
import SignInForm from './SignInForm';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: true },
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const asked = await searchParams;
  const next = safePath(typeof asked.next === 'string' ? asked.next : null, '/home');
  if (await getSession()) redirect(next);
  return <SignInForm next={next} failed={!!asked.error} />;
}
