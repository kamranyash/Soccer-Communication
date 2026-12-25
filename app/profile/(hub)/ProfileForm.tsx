'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mutate } from 'swr';
import { SelectField, TextArea, TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import { ME_URL } from '@/hooks/useMe';
import { AGE_GROUPS, LEVELS, REGION_NAMES, SIDE_CHOICES } from '@/lib/options';
import type { OwnCoach, OwnPlayer } from '@/lib/queries';
import { formValues, sendJson } from '@/lib/submit';
import PositionPicker from './PositionPicker';
import RecordFields from './RecordFields';
import Section from './Section';

export default function ProfileForm({
  player,
  coach,
  child,
}: {
  player: OwnPlayer | null;
  coach: OwnCoach | null;
  /** What to call the player, when it's their parent filling this in. */
  child?: string;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const saved = useRef('');
  const [state, setState] = useState<'same' | 'changed' | 'saving' | 'saved'>('same');
  const [error, setError] = useState('');
  const profile = (player ?? coach)!;
  const [region, setRegion] = useState(profile.region ?? '');

  const contents = () => JSON.stringify(formValues(form.current!));
  useEffect(() => {
    saved.current = contents();
  }, []);

  // Some fields are buttons, so compare the whole form instead of listening to each one.
  const check = () =>
    setTimeout(() => {
      if (!form.current) return;
      const changed = contents() !== saved.current;
      setState((now) => (now === 'saving' ? now : changed ? 'changed' : now === 'saved' ? 'saved' : 'same'));
    });

  // Leaving with changes that aren't saved.
  useEffect(() => {
    if (state !== 'changed') return;
    const closing = (e: BeforeUnloadEvent) => e.preventDefault();
    const following = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href], [data-leaves]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (confirm('Leave without saving your changes?')) return setState('same');
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('beforeunload', closing);
    document.addEventListener('click', following, true);
    return () => {
      window.removeEventListener('beforeunload', closing);
      document.removeEventListener('click', following, true);
    };
  }, [state]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setState('saving');
    const sent = contents();
    try {
      const { visible, ...values } = formValues(form.current!);
      await sendJson(`/api/profile/${player ? 'player' : 'coach'}`, 'PUT', { ...values, isPublic: visible === 'on' });
      saved.current = sent;
      setState(contents() === sent ? 'saved' : 'changed');
      mutate(ME_URL);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setState('changed');
    }
  };

  const team = (
    <>
      <SelectField label="Level" name="level" options={LEVELS} placeholder="Choose one" defaultValue={profile.level ?? ''} />
      <SelectField
        label="Region"
        name="region"
        options={REGION_NAMES}
        placeholder="Choose one"
        defaultValue={profile.region ?? ''}
        onChange={(e) => setRegion(e.target.value)}
      />
    </>
  );

  return (
    <form
      ref={form}
      onSubmit={submit}
      onInput={check}
      onClick={check}
      data-unsaved={state === 'changed' || state === 'saving' ? '' : undefined}
      className="space-y-10"
    >
      {player && (
        <Section title="Positions">
          <PositionPicker saved={player.position} region={region} />
        </Section>
      )}
      <Section title={child ? 'Team' : 'Your team'}>
        <div className="grid gap-5 sm:grid-cols-2">
          {player && (
            <>
              <SelectField label="Age group" name="ageGroup" options={AGE_GROUPS} placeholder="Choose one" defaultValue={player.ageGroup ?? ''} />
              <SelectField
                label="Looking for"
                name="gender"
                options={SIDE_CHOICES}
                placeholder="Choose one"
                defaultValue={player.gender ?? ''}
                hint="Picks the tryouts on the home page. Other members don’t see it."
              />
              <TextField label="Team" name="team" maxLength={120} defaultValue={player.team ?? ''} />
            </>
          )}
          {coach && (
            <>
              <TextField label="Club" name="club" maxLength={120} autoComplete="organization" defaultValue={coach.club ?? ''} />
              <TextField label="Team" name="teamName" maxLength={120} defaultValue={coach.teamName ?? ''} />
            </>
          )}
          {team}
        </div>
        {coach && <RecordFields record={coach.record} />}
      </Section>
      <Section title={child ? `About ${child}` : 'About you'}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" name="firstName" required={!!child} maxLength={60} autoComplete={child ? 'off' : 'given-name'} defaultValue={profile.firstName ?? ''} />
          <TextField label="Last name" name="lastName" maxLength={60} autoComplete={child ? 'off' : 'family-name'} defaultValue={profile.lastName ?? ''} />
        </div>
        <TextArea
          label="About"
          name="bio"
          rows={6}
          maxLength={3000}
          hint={
            coach
              ? 'Worth covering: your license, years coaching, practice nights and fields, how your team plays, what you’re looking for.'
              : 'Worth covering: stronger foot, grad year, height, what kind of team you want.'
          }
          defaultValue={profile.bio ?? ''}
        />
      </Section>
      <Section
        title="Contact"
        note={<>Optional. Members with a verified email can see these.{child ? ' Use yours, not your child’s.' : player && ' If you’re under 18, use a parent’s or guardian’s.'}</>}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Contact email" name="contactEmail" type="email" maxLength={200} defaultValue={profile.contactEmail ?? ''} />
          <TextField label="Contact phone" name="contactPhone" type="tel" maxLength={40} defaultValue={profile.contactPhone ?? ''} />
        </div>
      </Section>
      <Section title={`Who can find ${child ?? 'you'}`}>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-socal-mist p-4">
          <input type="checkbox" name="visible" defaultChecked={profile.isPublic} className="mt-1 h-5 w-5 shrink-0 accent-socal-blue" />
          <span>
            <span className="block font-semibold">Show {child ? 'this' : 'my'} profile in the directory</span>
            <span className="text-socal-slate">
              {coach ? 'Turning this off also hides your posts.' : 'Turn this off and only people you’ve messaged can reach you.'}
            </span>
          </span>
        </label>
      </Section>

      <div className={`z-20 -mx-5 border-t border-socal-line bg-white px-5 py-3 sm:mx-0 sm:px-0 sm:py-4 ${state === 'same' ? '' : 'sticky bottom-0'}`}>
        {error && (
          <div className="mb-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <div className="flex items-center gap-4">
          <button type="submit" disabled={state === 'saving' || state === 'same' || state === 'saved'} className="btn-primary">
            {state === 'saving' ? 'Saving' : 'Save changes'}
          </button>
          <p role="status" className={`font-semibold ${state === 'saved' ? 'text-socal-turfdeep' : 'text-socal-slate'}`}>
            {state === 'saved' ? 'Saved' : state === 'changed' ? 'Not saved yet' : ''}
          </p>
        </div>
      </div>
    </form>
  );
}
