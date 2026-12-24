import type { Metadata } from 'next';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';

export const metadata: Metadata = { title: 'Check your email', robots: { index: false } };

export default function VerifyEmailSentPage() {
  return (
    <AuthCard
      title="Check your email"
      intro={
        <>
          <p>Open the link we just sent to put your profile in the directory. It works for 24 hours.</p>
          <p className="mt-3">Not there? Look in spam. You can also sign in and send it again from your profile.</p>
        </>
      }
    >
      <Link href="/auth/signin" className="btn-primary w-full">
        Sign in
      </Link>
    </AuthCard>
  );
}
