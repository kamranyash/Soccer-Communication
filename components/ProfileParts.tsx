export function Facts({ items }: { items: { label: string; value?: string | null }[] }) {
  const shown = items.filter((i) => i.value);
  if (!shown.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-5 rounded-xl bg-socal-mist p-5 sm:grid-cols-4 sm:p-6">
      {shown.map((item) => (
        <div key={item.label}>
          <dt className="text-socal-slate">{item.label}</dt>
          <dd className="mt-0.5 font-display text-subheading font-extrabold [overflow-wrap:anywhere]">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ContactDetails({ email, phone }: { email?: string | null; phone?: string | null }) {
  if (!email && !phone) return null;
  return (
    <ul className="space-y-1 [overflow-wrap:anywhere]">
      {email && <li><a className="link" href={`mailto:${email}`}>{email}</a></li>}
      {phone && <li><a className="link" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></li>}
    </ul>
  );
}

type Media = { id: string; type: string; url: string; caption: string | null };

export function Highlights({ media, name }: { media: Media[]; name: string }) {
  if (!media.length) return null;
  return (
    <section>
      <h2 className="text-heading">Highlights</h2>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2">
        {media.map((m, i) => (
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
            {m.type === 'LINK' && /^https?:/i.test(m.url) ? (
              <a href={m.url} target="_blank" rel="noopener noreferrer nofollow" className="link">
                {m.caption || 'Watch highlights'}
              </a>
            ) : (
              m.caption && <p className="mt-1.5 text-socal-slate">{m.caption}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
