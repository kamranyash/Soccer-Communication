'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';
import { TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import SubmitButton from '@/components/SubmitButton';
import { formValues, sendJson } from '@/lib/submit';

export default function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/auth/forgot-password', 'POST', formValues(e.currentTarget));
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Reset your password" intro="Enter your email and we’ll send a link to choose a new one.">
      <form method="post" onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        {sent && (
          <Notice tone="success">
            If that email has an account, a reset link is on its way. It works for one hour.
          </Notice>
        )}
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <SubmitButton busy={busy} busyLabel="Sending">Send reset link</SubmitButton>
        <p className="text-center">
          <Link href="/auth/signin" className="link">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
