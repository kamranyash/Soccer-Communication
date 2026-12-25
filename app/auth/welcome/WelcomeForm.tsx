'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import AgreeNote from '@/components/AgreeNote';
import AuthCard from '@/components/AuthCard';
import { TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import RolePicker, { useAnswers } from '@/components/RolePicker';
import SubmitButton from '@/components/SubmitButton';
import type { Role } from '@/lib/roles';
import { formValues, SendError, sendJson } from '@/lib/submit';

export default function WelcomeForm({
  next,
  firstName,
  lastName,
  initialRole,
  initialPosition,
}: {
  next: string;
  firstName: string;
  lastName: string;
  initialRole: Role;
  initialPosition: string;
}) {
  const { answers, setAnswers, card } = useAnswers(initialRole, initialPosition);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/auth/role', 'POST', formValues(e.currentTarget));
      // A full load, so the menu picks up the new role.
      window.location.assign(next);
    } catch (err) {
      if (err instanceof SendError && err.answer.needsParent) {
        // That Google account was the child's. Sign-up opens for the parent and says why.
        await signOut({ callbackUrl: '/auth/signup?role=parent' });
        return;
      }
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="One more step" {...card} intro="Are you a player, a parent or a coach? You can’t switch later.">
      <form method="post" onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <RolePicker value={answers} onChange={setAnswers} />
        {/* Google gave us the parent's name, and a parent's profile is their child's. */}
        {answers.role !== 'PARENT' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="First name" name="firstName" autoComplete="given-name" maxLength={60} defaultValue={firstName} />
            <TextField label="Last name" name="lastName" autoComplete="family-name" maxLength={60} defaultValue={lastName} />
          </div>
        )}
        <AgreeNote role={answers.role} />
        <SubmitButton busy={busy} busyLabel="Creating the profile">Create profile</SubmitButton>
      </form>
    </AuthCard>
  );
}
