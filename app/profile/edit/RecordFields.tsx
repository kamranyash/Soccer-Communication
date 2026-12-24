'use client';

import { useState } from 'react';
import { MAX_SEASONS, blankSeason, formatRecord, parseRecord, seasonNames, type Season } from '@/lib/record';

const NUMBERS = [
  ['won', 'Won'],
  ['lost', 'Lost'],
  ['tied', 'Tied'],
] as const;

/** Season by season results. The rows go into the form as one hidden field. */
export default function RecordFields({ record }: { record: string | null }) {
  const seasons = seasonNames();
  const [rows, setRows] = useState<(Season & { key: number })[]>(() => {
    const saved = parseRecord(record);
    return (saved.length ? saved : [blankSeason(seasons[0])]).map((row, key) => ({ ...row, key }));
  });

  const change = (key: number, values: Partial<Season>) =>
    setRows((all) => all.map((row) => (row.key === key ? { ...row, ...values } : row)));
  const add = () =>
    setRows((all) => {
      const unused = seasons.find((name) => !all.some((row) => row.season === name));
      return [...all, { ...blankSeason(unused), key: Math.max(-1, ...all.map((row) => row.key)) + 1 }];
    });

  return (
    <fieldset>
      <legend className="field-label">Team record</legend>
      <p className="field-hint !mb-3 !mt-0">Newest season first. Players see this on your profile and next to your posts.</p>
      <input type="hidden" name="record" value={formatRecord(rows)} />
      <ul className="space-y-3">
        {rows.map((row, i) => (
          <li key={row.key} className="grid grid-cols-3 items-end gap-3 rounded-lg bg-socal-mist p-4 sm:grid-cols-[7.5rem_repeat(3,4.25rem)_1fr_auto]">
            <label className="col-span-3 sm:col-span-1">
              <span className="field-label">Season</span>
              <select value={row.season} onChange={(e) => change(row.key, { season: e.target.value })} className="field">
                <option value="">Not set</option>
                {row.season && !seasons.includes(row.season) && <option>{row.season}</option>}
                {seasons.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            {NUMBERS.map(([field, label]) => (
              <label key={field}>
                <span className="field-label">{label}</span>
                <input
                  value={row[field]}
                  onChange={(e) => change(row.key, { [field]: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                  inputMode="numeric"
                  autoComplete="off"
                  className="field text-center"
                />
              </label>
            ))}
            <label className="col-span-3 sm:col-span-1">
              <span className="field-label">Finish or title</span>
              <input
                value={row.note}
                onChange={(e) => change(row.key, { note: e.target.value })}
                maxLength={80}
                placeholder="State Cup finalist"
                autoComplete="off"
                className="field"
              />
            </label>
            <button
              type="button"
              onClick={() => setRows((all) => all.filter((r) => r.key !== row.key))}
              aria-label={`Remove season ${row.season || i + 1}`}
              className="col-span-3 justify-self-start py-2 font-semibold text-socal-blue hover:underline sm:col-span-1"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {rows.length < MAX_SEASONS && (
        <button type="button" onClick={add} className="btn-outline mt-3">
          Add a season
        </button>
      )}
    </fieldset>
  );
}
