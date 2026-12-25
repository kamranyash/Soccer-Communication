'use client';

import type { Child } from 'next-auth';
import useOpenChild from '@/hooks/useOpenChild';
import { SelectField } from './Field';

/**
 * Goes above a button that joins, posts or writes, so a parent with more than one child can see and
 * change who it's for. Nobody else sees anything.
 */
export default function ForChild({ kids, current }: { kids?: Child[]; current?: string }) {
  if (!kids || !current) return null;
  return kids.length > 1 ? <Picker kids={kids} current={current} /> : <span hidden data-child={current} />;
}

function Picker({ kids, current }: { kids: Child[]; current: string }) {
  const { open, opening, error } = useOpenChild(current);
  return (
    <div data-child={current}>
      <SelectField
        label="Who’s this for?"
        options={kids.map((kid) => ({ value: kid.id, label: kid.name }))}
        value={opening ?? current}
        onChange={(e) => open(e.target.value)}
        disabled={!!opening}
        hint={error || undefined}
      />
    </div>
  );
}
