'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SelectField } from './Field';
import Notice from './Notice';
import { REGION_NAMES, SIDE_CHOICES, TRYOUT_AGES } from '@/lib/options';
import { birthRange, seasonName } from '@/lib/seasons';
import { formValues, sendJson } from '@/lib/submit';

type Wanted = { ageGroup: string; gender: string; region: string };

/** Asks for an email when a new tryout fits, and shows what was asked for. */
export default function TryoutAlerts({
  saved,
  start,
  email,
  season,
  wide = false,
}: {
  /** What they get now, or null when the emails are off. */
  saved: Wanted | null;
  /** From the profile, to start with. */
  start: Wanted;
  email: string;
  /** The season clubs are picking teams for. */
  season: number;
  /** It has the whole width of the page on a computer, not half of it. */
  wide?: boolean;
}) {
  const router = useRouter();
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [age, setAge] = useState((saved ?? start).ageGroup);

  const send = async (method: 'PUT' | 'DELETE', body?: unknown) => {
    setError('');
    setBusy(true);
    try {
      await sendJson('/api/alerts', method, body);
      setChanging(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };

  const problem = error && (
    <div className="mt-4">
      <Notice tone="error">{error}</Notice>
    </div>
  );

  if (saved && !changing) {
    return (
      <div className="rounded-2xl bg-socal-mist p-5 sm:p-6">
        <h3 className="text-subheading">We’ll email you new tryouts</h3>
        <p className="mt-1.5 leading-snug [overflow-wrap:anywhere]">
          {saved.ageGroup} {saved.gender.toLowerCase()} in {saved.region}, to {email}.
        </p>
        <p className="mt-3 flex gap-5">
          <button type="button" className="link py-1" onClick={() => setChanging(true)} disabled={busy}>
            Change
          </button>
          <button type="button" className="link py-1" onClick={() => send('DELETE')} disabled={busy}>
            {busy ? 'Turning off' : 'Turn off'}
          </button>
        </p>
        {problem}
      </div>
    );
  }

  const from = saved ?? start;
  return (
    <form
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        send('PUT', formValues(e.currentTarget));
      }}
      className="rounded-2xl bg-socal-mist p-5 sm:p-6"
    >
      <h3 className="text-subheading">Get new tryouts by email</h3>
      <p className="mt-1.5 leading-snug text-socal-slate">One email on days something new fits. Nothing on the other days.</p>
      <div className={`mt-4 grid grid-cols-2 gap-3 ${wide ? 'sm:grid-cols-[1fr_1fr_1.5fr]' : 'sm:max-lg:grid-cols-[1fr_1fr_1.5fr]'}`}>
        <SelectField label="Age group" name="ageGroup" required options={TRYOUT_AGES} placeholder="Choose" value={age} onChange={(e) => setAge(e.target.value)} />
        <SelectField label="Looking for" name="gender" required options={SIDE_CHOICES} placeholder="Choose" defaultValue={from.gender} />
        <SelectField label="Region" name="region" required options={REGION_NAMES} placeholder="Choose" defaultValue={from.region} wrapperClassName={`col-span-2 ${wide ? 'sm:col-span-1' : 'sm:max-lg:col-span-1'}`} />
      </div>
      <p className="mt-3 leading-snug text-socal-slate">
        Go by the age group for {seasonName(season)}.{TRYOUT_AGES.includes(age) && ` ${age} is born ${birthRange(age, season)}.`}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Saving' : saved ? 'Save' : 'Email me new tryouts'}
        </button>
        {saved && (
          <button
            type="button"
            className="link py-1"
            onClick={() => {
              setAge(saved.ageGroup);
              setChanging(false);
            }}
          >
            Cancel
          </button>
        )}
      </div>
      {problem}
    </form>
  );
}
