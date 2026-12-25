'use client';

import { useState } from 'react';
import { ChoiceField, SelectField } from './Field';
import { POSITION_NAMES, REGION_NAMES, regionByName } from '@/lib/options';

export type Role = 'PLAYER' | 'COACH';

/** The questions every new account answers, whether it starts with an email or Google. */
export default function RolePicker({
  initialRole,
  initialPosition,
  onRole,
}: {
  initialRole: Role;
  initialPosition: string;
  onRole?: (role: Role) => void;
}) {
  const [role, setRole] = useState<Role>(initialRole);
  const [region, setRegion] = useState('');
  const cities = regionByName(region)?.cities;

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
        onChange={(value) => {
          setRole(value);
          onRole?.(value);
        }}
      />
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
    </>
  );
}
