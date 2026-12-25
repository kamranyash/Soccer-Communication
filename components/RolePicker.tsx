'use client';

import { useState } from 'react';
import { ChoiceField, SelectField, TextField } from './Field';
import Face from './Face';
import { POSITION_NAMES, REGION_NAMES, regionByName } from '@/lib/options';

export type Role = 'PLAYER' | 'COACH';
export type Answers = { role: Role; position: string; region: string; club: string };

/** The questions every new account answers, whether it starts with an email or Google. */
export default function RolePicker({ value, onChange }: { value: Answers; onChange: (value: Answers) => void }) {
  const { role, position, region, club } = value;
  const cities = regionByName(region)?.cities;
  const set = (changes: Partial<Answers>) => onChange({ ...value, ...changes });

  return (
    <>
      <ChoiceField
        label="I am a"
        name="role"
        options={[
          { value: 'PLAYER', label: 'Player' },
          { value: 'COACH', label: 'Coach' },
        ]}
        value={role}
        onChange={(next) => set({ role: next })}
      />
      {role === 'PLAYER' ? (
        <SelectField
          label="Position"
          name="position"
          options={POSITION_NAMES}
          placeholder="Choose later"
          value={position}
          onChange={(e) => set({ position: e.target.value })}
        />
      ) : (
        <TextField
          label="Club"
          name="club"
          maxLength={120}
          autoComplete="organization"
          value={club}
          onChange={(e) => set({ club: e.target.value })}
        />
      )}
      <SelectField
        label="Region"
        name="region"
        options={REGION_NAMES}
        placeholder="Choose later"
        value={region}
        onChange={(e) => set({ region: e.target.value })}
        hint={cities && `Includes ${cities.join(', ')}`}
      />
    </>
  );
}

/** The circle and photo change with the answers. */
export function useAnswers(role: Role, position: string) {
  const [answers, setAnswers] = useState<Answers>({ role, position, region: '', club: '' });
  const isCoach = answers.role === 'COACH';
  return {
    answers,
    setAnswers,
    card: {
      photo: isCoach ? ('field' as const) : ('sit' as const),
      line: isCoach ? 'Post a spot. Players message you.' : 'Coaches search by position. Be on the list.',
      face: <Face isCoach={isCoach} name={answers.club} region={answers.region} position={answers.position} className="h-full w-full" />,
      intro: isCoach ? 'Free. This is your badge until you add a photo.' : 'Free. This is your shirt until you add a photo.',
    },
  };
}
