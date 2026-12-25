'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';
import { PasswordField } from '@/components/Field';
import Notice from '@/components/Notice';
import SubmitButton from '@/components/SubmitButton';
import { formValues, sendJson } from '@/lib/submit';

export default function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/auth/reset-password', 'POST', { token, ...formValues(e.currentTarget) });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  if (done) {
    return (
      <AuthCard title="Password changed" intro="Use your new password from now on.">
        <Link href="/auth/signin" className="btn-primary w-full">
          Sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password">
      <form method="post" onSubmit={submit} className="space-y-5">
        {error && (
          <Notice tone="error">
            {error}{' '}
            <Link href="/auth/forgot-password" className="underline">
              Request a new link
            </Link>
          </Notice>
        )}
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="At least 8 characters"
        />
        <SubmitButton busy={busy} busyLabel="Saving">Save password</SubmitButton>
      </form>
    </AuthCard>
  );
}
