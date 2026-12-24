import type { Metadata } from 'next';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';
import ResetPasswordForm from './ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Choose a new password',
  robots: { index: false },
  // The reset token is in the URL, so never pass it to other sites.
  referrer: 'no-referrer',
};

export default function ResetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  if (typeof searchParams.token !== 'string' || !searchParams.token) {
    return (
      <AuthCard title="This link is incomplete" intro="Open the link from your email again, or request a new one.">
        <Link href="/auth/forgot-password" className="btn-primary w-full">
          Request a new link
        </Link>
      </AuthCard>
    );
  }
  return <ResetPasswordForm token={searchParams.token} />;
}
