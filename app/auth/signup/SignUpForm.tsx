'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthCard from '@/components/AuthCard';
import { PasswordField, SelectField, TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import { POSITION_NAMES, REGION_NAMES, regionByName } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

type Role = 'PLAYER' | 'COACH';

export default function SignUpForm({ initialRole, initialPosition }: { initialRole: Role; initialPosition: string }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
  const [region, setRegion] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cities = regionByName(region)?.cities;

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
      <form onSubmit={submit} className="space-y-5">
        {error && <Notice tone="error">{error}</Notice>}
        <fieldset>
          <legend className="field-label">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {(['PLAYER', 'COACH'] as const).map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="peer sr-only"
                />
                <span className="block rounded-lg border border-[#8D9BB8] px-4 py-2.5 text-center font-semibold peer-checked:border-socal-blue peer-checked:bg-socal-blue peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-socal-blue">
                  {value === 'PLAYER' ? 'Player' : 'Coach'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {role === 'PLAYER' && (
          <SelectField
            label="Position"
            name="position"
            options={POSITION_NAMES}
            placeholder="Choose later"
            defaultValue={initialPosition}
          />
        )}
        <SelectField
          label="Region"
          name="region"
          options={REGION_NAMES}
          placeholder="Choose later"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          hint={cities && `Includes ${cities.join(', ')}`}
        />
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
          Already have an account?{' '}
          <Link href="/auth/signin" className="link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
