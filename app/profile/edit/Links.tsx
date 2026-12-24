'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TextField } from '@/components/Field';
import Notice from '@/components/Notice';
import { MAX_LINKS, VIDEO_SITE_NAMES, siteName } from '@/lib/links';
import { formValues, sendJson } from '@/lib/submit';
import { RemoveMedia } from './uploads';

type Media = { id: string; type: string; url: string; caption: string | null };

/** Game footage for a player. For a coach, any page about the team. */
export default function Links({ media, isCoach }: { media: Media[]; isCoach: boolean }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const links = media.filter((m) => m.type === 'LINK');

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await sendJson('/api/profile/media', 'POST', formValues(form.current!));
      form.current!.reset();
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="border-t border-socal-line pt-8">
      <h2 className="text-heading">{isCoach ? 'Team links' : 'Game footage links'}</h2>
      <p className="mb-5 mt-2 max-w-[60ch] text-socal-slate">
        {isCoach
          ? 'Your schedule and standings, club site, game film or team Instagram. Anyone can see these.'
          : `Full games or highlights from ${VIDEO_SITE_NAMES.slice(0, -1).join(', ')} or ${VIDEO_SITE_NAMES[VIDEO_SITE_NAMES.length - 1]}. Only members with a verified email see them. Check that the video itself is set to allow anyone with the link.`}
      </p>
      {links.length > 0 && (
        <ul className="mb-6 divide-y divide-socal-line border-y border-socal-line">
          {links.map((link) => (
            <li key={link.id} className="flex items-center justify-between gap-5 py-2.5">
              <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="link">
                  {link.caption || link.url.replace(/^https:\/\/(www\.)?/, '')}
                </a>
                <span className="block text-socal-slate">{siteName(link.url)}</span>
              </span>
              <RemoveMedia id={link.id} label={link.caption || 'link'} />
            </li>
          ))}
        </ul>
      )}
      {links.length < MAX_LINKS && (
        <form ref={form} onSubmit={add} className="grid items-end gap-4 sm:grid-cols-[1.2fr_1fr_auto]">
          <TextField label="Link" name="url" type="text" inputMode="url" required maxLength={1000} autoComplete="off" placeholder={isCoach ? 'yourclub.com/schedule' : 'youtube.com/watch?v='} />
          <TextField label="Title" name="title" maxLength={120} autoComplete="off" placeholder={isCoach ? 'Schedule and standings' : 'League final, March 14, full game'} />
          <button type="submit" disabled={busy} className="btn-primary justify-self-start">
            {busy ? 'Adding' : 'Add link'}
          </button>
        </form>
      )}
      {error && (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
    </section>
  );
}
