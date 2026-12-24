'use client';

import { useState } from 'react';
import { embedUrl, siteName } from '@/lib/links';

type Media = { id: string; type: string; url: string; caption: string | null };

const tile = 'turf on-dark group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg text-white';

function PlayMark({ label }: { label: string }) {
  return (
    <>
      <span className="absolute inset-0 bg-socal-night/45 transition-colors group-hover:bg-socal-night/30" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-socal-ink">
        <svg viewBox="0 0 20 20" className="ml-1 h-6 w-6" fill="currentColor" aria-hidden="true">
          <path d="M4 2.5v15l13-7.5Z" />
        </svg>
      </span>
      <span className="absolute bottom-2.5 left-2.5 rounded bg-socal-night px-2 py-1 text-sm font-semibold">{label}</span>
    </>
  );
}

/** Nothing loads from another site until someone presses play. */
function LinkedVideo({ url, title }: { url: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const embed = embedUrl(url);
  if (!embed) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer nofollow ugc" className={tile} aria-label={`${title}, opens ${siteName(url)}`}>
        <PlayMark label={`Opens ${siteName(url)}`} />
      </a>
    );
  }
  if (!playing) {
    return (
      <button type="button" onClick={() => setPlaying(true)} className={tile} aria-label={`Play ${title}`}>
        <PlayMark label={siteName(url)} />
      </button>
    );
  }
  return (
    <iframe
      src={embed}
      title={title}
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video w-full rounded-lg bg-socal-ink"
    />
  );
}

/** Uploaded clips and linked games, newest first. */
export default function Footage({ media, name }: { media: Media[]; name: string }) {
  const shown = media.filter((m) => m.type !== 'LINK' || /^https:/i.test(m.url));
  if (!shown.length) return null;
  return (
    <section>
      <h2 className="text-heading">Game footage</h2>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2">
        {shown.map((m, i) => (
          <li key={m.id}>
            {m.type === 'VIDEO' && (
              <video
                src={m.url}
                controls
                playsInline
                preload="metadata"
                aria-label={m.caption || `${name}, clip ${i + 1}`}
                className="aspect-video w-full rounded-lg bg-socal-ink"
              />
            )}
            {m.type === 'IMAGE' && (
              <img src={m.url} alt={m.caption || name} loading="lazy" className="aspect-video w-full rounded-lg object-cover" />
            )}
            {m.type === 'LINK' && <LinkedVideo url={m.url} title={m.caption || `${name}, video ${i + 1}`} />}
            {m.caption && <p className="mt-2 font-semibold leading-snug [overflow-wrap:anywhere]">{m.caption}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
