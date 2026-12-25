'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mutate } from 'swr';
import Face from '@/components/Face';
import Notice from '@/components/Notice';
import { ME_URL } from '@/hooks/useMe';
import Cropper from './Cropper';

/** Your picture, or your child's. Press it to put a new one in. */
export default function PhotoCircle({
  photoUrl,
  canEdit,
  child,
  ...face
}: {
  photoUrl: string | null;
  canEdit: boolean;
  /** For a parent, whose picture this is. */
  child?: string;
  isCoach: boolean;
  name?: string | null;
  region?: string | null;
  position?: string | null;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (photo: Blob | null) => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/profile/photo', {
        headers: child ? { 'x-child': child } : undefined,
        ...(photo ? { method: 'PUT', body: photo } : { method: 'DELETE' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'The photo didn’t save. Try again.');
      setPicked(null);
      mutate(ME_URL);
      router.refresh();
    } catch (err) {
      setError(err instanceof TypeError ? 'No connection. Check your internet and try again.' : (err as Error).message);
    }
    setBusy(false);
  };

  const circle = <Face photoUrl={photoUrl} {...face} className="h-32 w-32 border-4 border-white sm:h-44 sm:w-44 sm:border-[6px]" />;
  if (!canEdit) return <div className="-mt-16 sm:-mt-24">{circle}</div>;

  return (
    <div className="-mt-16 sm:-mt-24">
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={photoUrl ? 'Change the photo' : 'Add a photo'}
        className="group relative block rounded-full"
      >
        {circle}
        <span className="absolute bottom-0.5 right-0.5 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-socal-bib text-socal-ink transition-transform group-hover:scale-110 sm:bottom-2 sm:right-2 sm:h-12 sm:w-12">
          <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7H7.500L9 4.500H15L16.5 7H19.500A1.5 1.5 0 0 1 21 8.500V18A1.5 1.5 0 0 1 19.5 19.500H4.500A1.5 1.5 0 0 1 3 18Z" />
            <circle cx="12" cy="13" r="3.6" />
          </svg>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Photo file"
        tabIndex={-1}
        className="sr-only"
        onChange={(e) => {
          setError('');
          setPicked(e.target.files?.[0] ?? null);
          e.target.value = '';
        }}
      />
      {photoUrl ? (
        <button type="button" onClick={() => save(null)} disabled={busy} className="mx-auto mt-1 block py-1 text-sm font-semibold text-socal-slate hover:text-socal-red hover:underline">
          {busy && !picked ? 'Removing' : 'Remove photo'}
        </button>
      ) : (
        <button type="button" onClick={() => input.current?.click()} className="mx-auto mt-1 block py-1 text-sm font-semibold text-socal-blue hover:underline">
          {child ? 'Add a photo' : 'Add your photo'}
        </button>
      )}
      {error && !picked && (
        <div className="mt-2 max-w-60">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {picked && <Cropper file={picked} busy={busy} error={error} onSave={save} onCancel={() => setPicked(null)} />}
    </div>
  );
}
