'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Notice from '@/components/Notice';
import { childShown, sendJson } from '@/lib/submit';
import Section from './Section';

async function readJson(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message || data.error || fallback);
  return data;
}

function FileButton({
  label,
  accept,
  busy,
  onFile,
}: {
  label: string;
  accept: string;
  busy: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <label className={`btn-outline cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-socal-blue ${busy ? 'pointer-events-none opacity-55' : ''}`}>
      {busy ? 'Uploading' : label}
      <input
        type="file"
        accept={accept}
        disabled={busy}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

export function VideoUpload({ media }: { media: { id: string; type: string; url: string }[] }) {
  const router = useRouter();
  const clips = media.filter((m) => m.type === 'VIDEO');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file: File) => {
    setBusy(true);
    setError('');
    try {
      const failed = 'The clip did not upload. Try again.';
      const config = await fetch('/api/upload/profile-video/config', { headers: childShown() });
      if (config.ok) {
        // Straight to Cloudinary, because clips are too big to go through our server.
        const { cloudName, uploadPreset } = await config.json();
        const form = new FormData();
        form.append('file', file);
        form.append('upload_preset', uploadPreset);
        form.append('folder', 'profile-videos');
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, { method: 'POST', body: form });
        const { secure_url } = await readJson(res, failed);
        await sendJson('/api/upload/profile-video', 'POST', { url: secure_url });
      } else if (config.status < 500) {
        await readJson(config, failed); // Not allowed, so don't send the file at all.
      } else {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/upload/profile-video', { method: 'POST', body: form, headers: childShown() });
        await readJson(res, failed);
      }
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section title="Clips" note="Short clips from your phone. For full games, add a link above. Clips save as soon as they upload.">
      <FileButton label="Add a clip" accept="video/*" busy={busy} onFile={upload} />
      {error && (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {clips.length > 0 && (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2">
          {clips.map((clip, i) => (
            <li key={clip.id}>
              <video src={clip.url} controls playsInline preload="metadata" aria-label={`Clip ${i + 1}`} className="aspect-video w-full rounded-lg bg-socal-ink" />
              <RemoveMedia id={clip.id} label={`clip ${i + 1}`} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** Takes a clip or link off the profile, after a second press. */
export function RemoveMedia({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'sure' | 'busy'>('idle');
  const [error, setError] = useState('');

  const press = async () => {
    if (state === 'idle') return setState('sure');
    setState('busy');
    try {
      await sendJson('/api/profile/media', 'DELETE', { id });
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  return (
    <span>
      <button
        type="button"
        onClick={press}
        onBlur={() => state === 'sure' && setState('idle')}
        disabled={state === 'busy'}
        aria-label={state === 'sure' ? undefined : `Remove ${label}`}
        className={`py-2 font-semibold hover:underline ${state === 'idle' ? 'text-socal-blue' : 'text-socal-red'}`}
      >
        {state === 'idle' ? 'Remove' : state === 'sure' ? 'Press again to remove' : 'Removing'}
      </button>
      {error && <span role="alert" className="ml-3 text-socal-red">{error}</span>}
    </span>
  );
}
