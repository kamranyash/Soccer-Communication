'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import AuthCard from '@/components/AuthCard';
import { PasswordField, TextField } from '@/components/Field';
import GoogleButton from '@/components/GoogleButton';
import Notice from '@/components/Notice';
import { formValues } from '@/lib/submit';

export default function SignInForm({ next, google, failed }: { next: string; google: boolean; failed: boolean }) {
  const router = useRouter();
  const [error, setError] = useState(failed ? 'Sign in didn’t go through. Try again.' : '');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { email, password } = formValues(e.currentTarget);
    const result = await signIn('credentials', { email, password, redirect: false }).catch(() => null);
    if (!result || result.error) {
      setError(
        result?.status === 401
          ? 'That email and password don’t match an account.'
          : 'Sign in didn’t go through. Check your connection and try again.'
      );
      setBusy(false);
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <AuthCard title="Sign in">
      {error && (
        <div className="mb-5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {google && <GoogleButton callbackUrl={`/auth/welcome?next=${encodeURIComponent(next)}`} />}
      <form onSubmit={submit} className="space-y-5">
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          hint={
            <Link href="/auth/forgot-password" className="link">
              Forgot your password?
            </Link>
          }
        />
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Signing in' : 'Sign in'}
        </button>
        <p className="text-center text-socal-slate">
          New here?{' '}
          <Link href="/auth/signup" className="link">
            Create a free account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
