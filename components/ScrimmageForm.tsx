'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChoiceField, SelectField, TextArea, TextField } from './Field';
import Notice from './Notice';
import { FIELD_CHOICES, LEVELS, REGION_NAMES, TEAM_GENDERS, TRYOUT_AGES } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

export type ScrimmageValues = {
  id: string;
  ageGroup: string;
  gender: string;
  level: string;
  hasField: boolean;
  place: string | null;
  region: string;
  date: string;
  note: string | null;
};

export default function ScrimmageForm({
  scrimmage,
  defaults,
}: {
  scrimmage?: ScrimmageValues;
  defaults?: { level?: string | null; region?: string | null };
}) {
  const router = useRouter();
  const [field, setField] = useState<'yes' | 'no'>(scrimmage && !scrimmage.hasField ? 'no' : 'yes');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const values = formValues(e.currentTarget);
      if (scrimmage) {
        await sendJson(`/api/scrimmages/${scrimmage.id}`, 'PUT', values);
        router.push(`/scrimmages/${scrimmage.id}`);
      } else {
        const { id } = await sendJson<{ id: string }>('/api/scrimmages', 'POST', values);
        router.push(`/scrimmages/${id}`);
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const level = scrimmage?.level ?? defaults?.level ?? '';

  return (
    <form onSubmit={submit} className="space-y-5">
      <ChoiceField label="Field" name="hasField" options={FIELD_CHOICES} value={field} onChange={setField} />
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          label="Age group"
          name="ageGroup"
          required
          options={TRYOUT_AGES}
          placeholder="Choose"
          defaultValue={scrimmage?.ageGroup ?? ''}
        />
        <SelectField
          label="Team"
          name="gender"
          required
          options={TEAM_GENDERS}
          placeholder="Choose"
          defaultValue={scrimmage?.gender ?? ''}
        />
        <SelectField
          label="Level"
          name="level"
          required
          options={LEVELS}
          placeholder="Choose"
          defaultValue={LEVELS.includes(level) ? level : ''}
        />
      </div>
      <TextField
        key={field}
        label={field === 'yes' ? 'Field and city' : 'Where you can travel'}
        name="place"
        required={field === 'yes'}
        maxLength={160}
        defaultValue={scrimmage?.place ?? ''}
        hint="Only verified coaches see this"
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Region"
          name="region"
          required
          options={REGION_NAMES}
          placeholder="Choose a region"
          defaultValue={scrimmage?.region ?? defaults?.region ?? ''}
        />
        <TextField
          label="Date and kickoff"
          name="date"
          type="datetime-local"
          defaultValue={scrimmage?.date}
          hint="Leave empty if you’re flexible"
        />
      </div>
      <TextArea
        label="Details"
        name="note"
        rows={4}
        maxLength={1500}
        defaultValue={scrimmage?.note ?? ''}
        hint="Game length, referee, splitting field costs, other days that work. Every coach here can see this."
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {scrimmage ? (busy ? 'Saving' : 'Save changes') : busy ? 'Posting' : 'Post scrimmage'}
        </button>
        <Link href={scrimmage ? `/scrimmages/${scrimmage.id}` : '/scrimmages'} className="btn-outline">
          Back
        </Link>
      </div>
    </form>
  );
}
