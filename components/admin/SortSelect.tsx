'use client';

/** Reloads the list as soon as a different order is picked. */
export default function SortSelect({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  return (
    <select key={value} id="sort" name="sort" defaultValue={value} onChange={(e) => e.currentTarget.form?.requestSubmit()} className="field">
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
