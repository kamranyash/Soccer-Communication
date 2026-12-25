'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChoiceField, SelectField, TextArea, TextField } from './Field';
import Notice from './Notice';
import { PICKUP_AGES, PICKUP_LENGTHS, PICKUP_LEVELS, REGION_NAMES } from '@/lib/options';
import { formValues, sendJson } from '@/lib/submit';

export type PickupValues = {
  id: string;
  startsAt: string;
  minutes: string;
  place: string;
  city: string;
  region: string;
  ages: string;
  level: string;
  needed: number | null;
  note: string | null;
};

export default function PickupForm({ game, defaultRegion }: { game?: PickupValues; defaultRegion?: string | null }) {
  const router = useRouter();
  const [when, setWhen] = useState<'now' | 'later'>(game ? 'later' : 'now');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const values = formValues(e.currentTarget);
      if (game) {
        await sendJson(`/api/pickup/${game.id}`, 'PUT', { ...values, when });
        router.push(`/pickup/${game.id}`);
      } else {
        const { id } = await sendJson<{ id: string }>('/api/pickup', 'POST', values);
        router.push(`/pickup/${id}`);
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      {!game && (
        <ChoiceField
          label="When"
          name="when"
          options={[
            { value: 'now', label: 'Playing now' },
            { value: 'later', label: 'Later' },
          ]}
          value={when}
          onChange={setWhen}
        />
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {when === 'later' && (
          <TextField
            label="Day and time"
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={game?.startsAt}
            hint="Up to 30 days ahead"
          />
        )}
        <SelectField label="How long" name="minutes" options={PICKUP_LENGTHS} defaultValue={game?.minutes ?? '120'} />
      </div>
      <TextField
        label="Field or park"
        name="place"
        required
        maxLength={120}
        defaultValue={game?.place}
        hint="Public fields only, never a home address. Only signed-in members see it."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="City" name="city" required maxLength={60} defaultValue={game?.city} />
        <SelectField
          label="Region"
          name="region"
          required
          options={REGION_NAMES}
          placeholder="Choose a region"
          defaultValue={game?.region ?? defaultRegion ?? ''}
        />
        <SelectField label="Ages" name="ages" options={PICKUP_AGES} defaultValue={game?.ages ?? 'All ages'} />
        <SelectField label="Level" name="level" options={PICKUP_LEVELS} defaultValue={game?.level ?? 'All levels'} />
      </div>
      <TextField
        label="Players you still need"
        name="needed"
        type="number"
        inputMode="numeric"
        min={1}
        max={40}
        defaultValue={game?.needed ?? ''}
        hint="Leave empty if anyone can come"
      />
      <TextArea
        label="Anything else"
        name="note"
        rows={3}
        maxLength={600}
        defaultValue={game?.note ?? ''}
        hint="Where to meet, shirt colors, turf or grass"
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {game ? (busy ? 'Saving' : 'Save changes') : busy ? 'Posting' : 'Post game'}
        </button>
        <Link href={game ? `/pickup/${game.id}` : '/pickup'} className="btn-outline">
          Back
        </Link>
      </div>
    </form>
  );
}
