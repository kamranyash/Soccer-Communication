import type { Metadata } from 'next';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';

export const metadata: Metadata = { title: 'Email verification', robots: { index: false } };

export default async function VerifiedPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if ((await searchParams).status === 'expired') {
    return (
      <AuthCard
        title="This link no longer works"
        intro="It may have expired or already been used. Sign in: if your email still needs verifying, you can send a new link from your profile."
      >
        <Link href="/auth/signin?next=/profile" className="btn-primary w-full">
          Sign in
        </Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Email verified" intro="Your profile is in the directory. Fill in the rest so people can find you.">
      <Link href="/auth/signin?next=/profile" className="btn-primary w-full">
        Finish your profile
      </Link>
    </AuthCard>
  );
}
