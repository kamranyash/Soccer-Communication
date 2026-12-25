'use client';

import { SelectField, TextField } from './Field';
import { AGE_GROUPS, POSITION_NAMES, REGION_NAMES, regionByName } from '@/lib/options';

export type ChildAnswers = { child: string; ageGroup: string; position: string; region: string };

/** What a parent says about a child to sign them up. */
export default function ChildFields({ value, onChange }: { value: ChildAnswers; onChange: (changes: Partial<ChildAnswers>) => void }) {
  const cities = regionByName(value.region)?.cities;
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3">
        <TextField
          label="Child’s first name"
          name="firstName"
          required
          maxLength={60}
          autoComplete="off"
          value={value.child}
          onChange={(e) => onChange({ child: e.target.value })}
        />
        <SelectField
          label="Age group"
          name="ageGroup"
          options={AGE_GROUPS}
          placeholder="Later"
          value={value.ageGroup}
          onChange={(e) => onChange({ ageGroup: e.target.value })}
        />
      </div>
      <SelectField
        label="Position"
        name="position"
        options={POSITION_NAMES}
        placeholder="Choose later"
        value={value.position}
        onChange={(e) => onChange({ position: e.target.value })}
      />
      <SelectField
        label="Region"
        name="region"
        options={REGION_NAMES}
        placeholder="Choose later"
        value={value.region}
        onChange={(e) => onChange({ region: e.target.value })}
        hint={cities && `Includes ${cities.join(', ')}`}
      />
    </>
  );
}
