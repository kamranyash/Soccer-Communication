'use client';

import { useId, useState } from 'react';

type Base = { label: string; hint?: React.ReactNode; wrapperClassName?: string };

function Wrapper({ label, hint, wrapperClassName, id, children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className={wrapperClassName}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, wrapperClassName, ...props }: Base & React.ComponentProps<'input'>) {
  const id = useId();
  return (
    <Wrapper {...{ label, hint, wrapperClassName, id }}>
      <input {...props} id={id} aria-describedby={hint ? `${id}-hint` : undefined} className="field" />
    </Wrapper>
  );
}

export function TextArea({ label, hint, wrapperClassName, ...props }: Base & React.ComponentProps<'textarea'>) {
  const id = useId();
  return (
    <Wrapper {...{ label, hint, wrapperClassName, id }}>
      <textarea {...props} id={id} aria-describedby={hint ? `${id}-hint` : undefined} className="field" />
    </Wrapper>
  );
}

export function SelectField({
  label,
  hint,
  wrapperClassName,
  options,
  placeholder,
  ...props
}: Base &
  React.ComponentProps<'select'> & {
    options: readonly (string | { value: string; label: string })[];
    placeholder?: string;
  }) {
  const id = useId();
  const list = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const saved = props.defaultValue ?? props.value;
  // Older profiles hold free text that isn't in the list. Keep it selectable
  // so saving the form doesn't wipe it.
  if (typeof saved === 'string' && saved && !list.some((o) => o.value === saved)) {
    list.unshift({ value: saved, label: saved });
  }
  return (
    <Wrapper {...{ label, hint, wrapperClassName, id }}>
      <select {...props} id={id} aria-describedby={hint ? `${id}-hint` : undefined} className="field">
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {list.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

/** Two or three options side by side, for a choice that changes the rest of the form. */
export function ChoiceField<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className={`grid ${options.length === 3 ? 'grid-cols-3 gap-2 sm:gap-3' : 'grid-cols-2 gap-3'}`}>
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="block rounded-lg border border-[#8D9BB8] px-2 py-2.5 text-center font-semibold peer-checked:border-socal-blue peer-checked:bg-socal-blue peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-socal-blue">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PasswordField({ label, hint, wrapperClassName, ...props }: Base & React.ComponentProps<'input'>) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <Wrapper {...{ label, hint, wrapperClassName, id }}>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={shown ? 'text' : 'password'}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="field pr-16"
        />
        <button
          type="button"
          // Keeps the cursor, and a phone's keyboard, where they were.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShown(!shown)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-1 my-1 rounded-md px-3 text-sm font-semibold text-socal-blue"
        >
          {shown ? 'Hide' : 'Show'}
        </button>
      </div>
    </Wrapper>
  );
}
