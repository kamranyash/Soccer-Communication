'use client';

import { useState } from 'react';
import BirthDate from './BirthDate';
import ChildFields, { type ChildAnswers } from './ChildFields';
import { ChoiceField, SelectField, TextField } from './Field';
import Face from './Face';
import { POSITION_NAMES, REGION_NAMES, regionByName } from '@/lib/options';
import type { Role } from '@/lib/roles';

export type Answers = ChildAnswers & { role: Role; club: string };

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
          { value: 'PARENT', label: 'Parent' },
          { value: 'COACH', label: 'Coach' },
        ]}
        value={role}
        onChange={(next) => set({ role: next })}
      />
      {role === 'PARENT' ? (
        <ChildFields value={value} onChange={set} />
      ) : (
        <>
          {role === 'PLAYER' && <BirthDate />}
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
      )}
    </>
  );
}

const CARDS = {
  PLAYER: {
    photo: 'sit' as const,
    line: 'Coaches search by position. Be on the list.',
    intro: 'Free. This is your shirt until you add a photo.',
  },
  PARENT: {
    photo: 'cleats' as const,
    line: 'One sign-in for all your players.',
    intro: 'Free. More than one child? Add the others once you’re in.',
  },
  COACH: {
    photo: 'field' as const,
    line: 'Post a spot. Players message you.',
    intro: 'Free. This is your badge until you add a photo.',
  },
};

/** The circle and photo change with the answers. */
export function useAnswers(role: Role, position: string) {
  const [answers, setAnswers] = useState<Answers>({ role, position, region: '', club: '', child: '', ageGroup: '', gender: '' });
  return {
    answers,
    setAnswers,
    card: {
      ...CARDS[answers.role],
      face: (
        <Face
          isCoach={answers.role === 'COACH'}
          name={answers.club}
          region={answers.region}
          position={answers.position}
          className="h-full w-full"
        />
      ),
    },
  };
}
