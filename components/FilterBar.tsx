'use client';

import { useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';

export type FilterField = {
  name: string;
  label: string;
  /** Leave out for a text search. */
  options?: readonly (string | { value: string; label: string })[];
  /** Label for "no filter". */
  any?: string;
  placeholder?: string;
};

export default function FilterBar({
  path,
  fields,
  values,
}: {
  path: string;
  fields: FilterField[];
  values: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [pending, startTransition] = useTransition();
  const active = fields.some((f) => values[f.name]);

  const go = (url: string) => startTransition(() => router.replace(url, { scroll: false }));

  const apply = () => {
    clearTimeout(timer.current);
    const params = new URLSearchParams();
    new FormData(form.current!).forEach((value, key) => {
      if (String(value).trim()) params.set(key, String(value).trim());
    });
    go(params.size ? `${path}?${params}` : path);
  };

  const clear = () => {
    clearTimeout(timer.current);
    form.current!.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]').forEach((el) => (el.value = ''));
    go(path);
  };

  return (
    <form
      ref={form}
      action={path}
      role="search"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="page relative z-10 -mt-16"
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-2xl bg-white p-5 shadow-lift lg:flex lg:items-end">
        {fields.map((field) => (
          <div key={field.name} className={field.options ? 'min-w-0 lg:flex-1' : 'col-span-2 lg:flex-[1.5]'}>
            <label htmlFor={`filter-${field.name}`} className="field-label">
              {field.label}
            </label>
            {field.options ? (
              <select
                id={`filter-${field.name}`}
                name={field.name}
                defaultValue={values[field.name] ?? ''}
                onChange={apply}
                className="field"
              >
                <option value="">{field.any ?? 'Any'}</option>
                {field.options.map((option) => {
                  const { value, label } = typeof option === 'string' ? { value: option, label: option } : option;
                  return (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  );
                })}
              </select>
            ) : (
              <input
                id={`filter-${field.name}`}
                name={field.name}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                defaultValue={values[field.name] ?? ''}
                placeholder={field.placeholder}
                onChange={() => {
                  clearTimeout(timer.current);
                  timer.current = setTimeout(apply, 400);
                }}
                className="field"
              />
            )}
          </div>
        ))}
        <noscript>
          <button className="btn-primary">Apply</button>
        </noscript>
        {active && (
          <button type="button" onClick={clear} className="btn-outline col-span-2">
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
