'use client';

import { useState } from 'react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const numbers = (from: number, to: number) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => String(from + (to < from ? -i : i)));

/** Three lists instead of a calendar, because a birthday can be a long way back. Sent as "2014-05-09". */
export default function BirthDate() {
  const [{ month, day, year }, setParts] = useState({ month: '', day: '', year: '' });
  const thisYear = new Date().getFullYear();
  const parts = [
    { key: 'month', label: 'Month', value: month, auto: 'bday-month', options: MONTHS.map((label, i) => ({ value: String(i + 1), label })) },
    { key: 'day', label: 'Day', value: day, auto: 'bday-day', options: numbers(1, 31).map((n) => ({ value: n, label: n })) },
    { key: 'year', label: 'Year', value: year, auto: 'bday-year', options: numbers(thisYear, thisYear - 100).map((n) => ({ value: n, label: n })) },
  ];
  return (
    <fieldset>
      <legend className="field-label">Birth date</legend>
      <div className="grid grid-cols-[1.5fr_1fr_1.15fr] gap-2 sm:gap-3">
        {parts.map((part) => (
          <select
            key={part.key}
            aria-label={part.label}
            autoComplete={part.auto}
            required
            value={part.value}
            onChange={(e) => setParts((now) => ({ ...now, [part.key]: e.target.value }))}
            className="field"
          >
            <option value="">{part.label}</option>
            {part.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ))}
      </div>
      <input type="hidden" name="birthDate" value={month && day && year && [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')} />
      <p className="field-hint">We check it once and don’t save it.</p>
    </fieldset>
  );
}
