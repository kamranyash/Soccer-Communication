'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SelectField, TextArea, TextField } from './Field';
import Notice from './Notice';
import { REGION_NAMES, TOURNAMENT_GENDERS, TRYOUT_AGES } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

export type TournamentValues = {
  id: string;
  name: string;
  starts: string;
  ends: string;
  youngest: string;
  oldest: string;
  gender: string;
  region: string;
  place: string;
  fee: string | null;
  deadline: string | null;
  url: string | null;
  note: string | null;
};

export default function TournamentForm({ tournament: t, region }: { tournament?: TournamentValues; region?: string | null }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [starts, setStarts] = useState(t?.starts ?? '');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const values = formValues(e.currentTarget);
      const { id } = await sendJson<{ id: string }>(t ? `/api/tournaments/${t.id}` : '/api/tournaments', t ? 'PUT' : 'POST', values);
      router.push(`/tournaments/${id}`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField label="Name" name="name" required maxLength={100} defaultValue={t?.name} />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="First day" name="starts" type="date" required defaultValue={t?.starts} onChange={(e) => setStarts(e.target.value)} />
        <TextField label="Last day" name="ends" type="date" required min={starts} defaultValue={t?.ends} />
        <TextField label="Sign up by" name="deadline" type="date" max={starts} defaultValue={t?.deadline ?? ''} hint="Optional" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField label="Youngest" name="youngest" required options={TRYOUT_AGES} placeholder="Choose" defaultValue={t?.youngest ?? ''} />
        <SelectField label="Oldest" name="oldest" required options={TRYOUT_AGES} placeholder="Choose" defaultValue={t?.oldest ?? ''} />
        <SelectField label="Teams" name="gender" required options={TOURNAMENT_GENDERS} placeholder="Choose" defaultValue={t?.gender ?? ''} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Fields and city" name="place" required maxLength={160} defaultValue={t?.place} />
        <SelectField label="Region" name="region" required options={REGION_NAMES} placeholder="Choose a region" defaultValue={t?.region ?? region ?? ''} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Entry fee" name="fee" maxLength={80} defaultValue={t?.fee ?? ''} hint="Optional" />
        <TextField label="Link to sign up" name="url" inputMode="url" maxLength={600} autoComplete="off" defaultValue={t?.url ?? ''} hint="Optional" />
      </div>
      <TextArea
        label="Details"
        name="note"
        rows={5}
        maxLength={1500}
        defaultValue={t?.note ?? ''}
        hint="Games guaranteed, divisions, guest player rules. Everyone can see this."
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Saving' : t ? 'Save changes' : 'Post tournament'}
        </button>
        <Link href={t ? `/tournaments/${t.id}` : '/tournaments'} className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
