'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthCard from '@/components/AuthCard';
import { PasswordField, TextField } from '@/components/Field';
import GoogleButton from '@/components/GoogleButton';
import Notice from '@/components/Notice';
import RolePicker, { type Role } from '@/components/RolePicker';
import { formValues, sendJson } from '@/lib/submit';

export default function SignUpForm({
  initialRole,
  initialPosition,
  google,
}: {
  initialRole: Role;
  initialPosition: string;
  google: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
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
    <AuthCard title="Create your profile" intro="Free for players and coaches.">
      {google && (
        <GoogleButton
          callbackUrl={`/auth/welcome?${new URLSearchParams({ role: role.toLowerCase(), position: initialPosition })}`}
        />
      )}
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <RolePicker initialRole={initialRole} initialPosition={initialPosition} onRole={setRole} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="At least 8 characters"
        />
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Creating your profile' : 'Create profile'}
        </button>
        <p className="text-center text-socal-slate">
          <Link href="/privacy" className="link">
            What we collect and who can see it
          </Link>
        </p>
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
