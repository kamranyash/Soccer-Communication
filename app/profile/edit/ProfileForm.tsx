'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SelectField, TextArea, TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import { AGE_GROUPS, LEVELS, POSITION_NAMES, REGION_NAMES } from '@/lib/options';
import type { OwnCoach, OwnPlayer } from '@/lib/queries';
import { formValues, sendJson } from '@/lib/submit';
import Links from './Links';
import RecordFields from './RecordFields';
import { PhotoUpload, VideoUpload } from './uploads';

export default function ProfileForm({ player, coach }: { player: OwnPlayer | null; coach: OwnCoach | null }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const profile = (player ?? coach)!;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { visible, ...values } = formValues(e.currentTarget);
      await sendJson(`/api/profile/${player ? 'player' : 'coach'}`, 'PUT', { ...values, isPublic: visible === 'on' });
      router.push('/profile');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-10">
      <PhotoUpload url={profile.photoUrl} profile={profile} />

      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" name="firstName" maxLength={60} autoComplete="given-name" defaultValue={profile.firstName ?? ''} />
          <TextField label="Last name" name="lastName" maxLength={60} autoComplete="family-name" defaultValue={profile.lastName ?? ''} />
          {player && (
            <>
              <SelectField label="Position" name="position" options={POSITION_NAMES} placeholder="Choose one" defaultValue={player.position ?? ''} />
              <SelectField label="Age group" name="ageGroup" options={AGE_GROUPS} placeholder="Choose one" defaultValue={player.ageGroup ?? ''} />
              <TextField label="Team" name="team" maxLength={120} defaultValue={player.team ?? ''} />
            </>
          )}
          {coach && (
            <>
              <TextField label="Club" name="club" maxLength={120} autoComplete="organization" defaultValue={coach.club ?? ''} />
              <TextField label="Team" name="teamName" maxLength={120} defaultValue={coach.teamName ?? ''} />
            </>
          )}
          <SelectField label="Level" name="level" options={LEVELS} placeholder="Choose one" defaultValue={profile.level ?? ''} />
          <SelectField label="Region" name="region" options={REGION_NAMES} placeholder="Choose one" defaultValue={profile.region ?? ''} />
        </div>
        {coach && <RecordFields record={coach.record} />}
        <TextArea
          label="About"
          name="bio"
          rows={6}
          maxLength={3000}
          hint={
            coach
              ? 'Worth covering: your license, years coaching, practice nights and fields, how your team plays, what you’re looking for.'
              : 'Worth covering: stronger foot, other positions, grad year, height, what kind of team you want.'
          }
          defaultValue={profile.bio ?? ''}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Contact email" name="contactEmail" type="email" maxLength={200} defaultValue={profile.contactEmail ?? ''} />
          <TextField label="Contact phone" name="contactPhone" type="tel" maxLength={40} defaultValue={profile.contactPhone ?? ''} />
        </div>
        <p className="field-hint !mt-2">
          Optional. Members with a verified email can see these.
          {player && ' If you’re under 18, use a parent’s or guardian’s.'}
        </p>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-socal-mist p-4">
          <input type="checkbox" name="visible" defaultChecked={profile.isPublic} className="mt-1 h-5 w-5 shrink-0 accent-socal-blue" />
          <span>
            <span className="block font-semibold">Show my profile in the directory</span>
            <span className="text-socal-slate">
              {coach ? 'Turning this off also hides your posts.' : 'Turn this off and only people you’ve messaged can reach you.'}
            </span>
          </span>
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Saving' : 'Save changes'}
          </button>
          <Link href="/profile" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>

      {player && <VideoUpload media={player.media} />}
      <Links media={profile.media} isCoach={!!coach} />
    </div>
  );
}
