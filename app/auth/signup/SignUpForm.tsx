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
import type { Role } from '@/lib/roles';
import { formValues, sendJson } from '@/lib/submit';

export default function SignUpForm({
  initialRole,
  initialPosition,
}: {
  initialRole: Role;
  initialPosition: string;
}) {
  const router = useRouter();
  const { answers, setAnswers, card } = useAnswers(initialRole, initialPosition);
  const isParent = answers.role === 'PARENT';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/auth/signup', 'POST', formValues(e.currentTarget));
      router.push('/auth/verify-email-sent');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title={isParent ? 'Sign up your child' : 'Create your profile'} {...card}>
      <GoogleButton
        callbackUrl={`/auth/welcome?${new URLSearchParams({ role: answers.role.toLowerCase(), position: answers.position })}`}
      />
      <form onSubmit={submit} className="space-y-5">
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
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Creating the profile' : 'Create profile'}
        </button>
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
