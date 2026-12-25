'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AgreeNote from '@/components/AgreeNote';
import AuthCard from '@/components/AuthCard';
import { PasswordField, TextField } from '@/components/Field';
import GoogleButton from '@/components/GoogleButton';
import Notice from '@/components/Notice';
import RolePicker, { useAnswers } from '@/components/RolePicker';
import SubmitButton from '@/components/SubmitButton';
import type { Role } from '@/lib/roles';
import { formValues, SendError, sendJson } from '@/lib/submit';

export default function SignUpForm({
  initialRole,
  initialPosition,
  needsParent,
}: {
  initialRole: Role;
  initialPosition: string;
  /** Someone under 13 tried to sign up in this browser, so this says what to do about it. */
  needsParent?: string;
}) {
  const router = useRouter();
  const { answers, setAnswers, card } = useAnswers(initialRole, initialPosition);
  const isParent = answers.role === 'PARENT';
  const [error, setError] = useState(needsParent ?? '');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/auth/signup', 'POST', formValues(form));
      router.push('/auth/verify-email-sent');
    } catch (err) {
      if (err instanceof SendError && err.answer.needsParent) {
        // The parent starts with an empty form, not their child's email and password.
        form.reset();
        setAnswers({ ...answers, role: 'PARENT' });
        window.scrollTo({ top: 0 });
      }
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title={isParent ? 'Sign up your child' : 'Create your profile'} {...card}>
      <GoogleButton
        callbackUrl={`/auth/welcome?${new URLSearchParams({ role: answers.role.toLowerCase(), position: answers.position })}`}
      />
      <form method="post" onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <RolePicker value={answers} onChange={setAnswers} />
        <TextField label={isParent ? 'Your email' : 'Email'} name="email" type="email" autoComplete="email" required />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="At least 8 characters"
        />
        <AgreeNote role={answers.role} />
        <SubmitButton busy={busy} busyLabel="Creating the profile">Create profile</SubmitButton>
        <p className="text-center text-socal-slate">
          Already have an account?{' '}
          <Link href="/auth/signin" className="link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
