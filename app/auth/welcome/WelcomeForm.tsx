'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthCard from '@/components/AuthCard';
import { TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import RolePicker, { type Role } from '@/components/RolePicker';
import { formValues, sendJson } from '@/lib/submit';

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
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="One more step" intro="Are you here as a player or a coach? You can’t switch later.">
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <RolePicker initialRole={initialRole} initialPosition={initialPosition} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" name="firstName" autoComplete="given-name" maxLength={60} defaultValue={firstName} />
          <TextField label="Last name" name="lastName" autoComplete="family-name" maxLength={60} defaultValue={lastName} />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Creating your profile' : 'Create profile'}
        </button>
        <p className="text-center text-socal-slate">
          <Link href="/privacy" className="link">
            What we collect and who can see it
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
