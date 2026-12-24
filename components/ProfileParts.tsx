import { siteName } from '@/lib/links';
import { parseRecord, score } from '@/lib/record';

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

/** Results by season. A single result with nothing to add is already in the facts above it. */
export function Seasons({ record }: { record?: string | null }) {
  const seasons = parseRecord(record);
  if (!seasons.some((s) => s.season || s.note) && seasons.length < 2) return null;
  const cell = 'px-3 py-3 first:pl-0 last:pr-0';
  return (
    <section>
      <h2 className="text-heading">Record</h2>
      <table className="mt-3 w-full max-w-2xl border-b border-socal-line text-left">
        <thead className="text-sm text-socal-slate">
          <tr>
            <th className={cell}>Season</th>
            <th className={`${cell} whitespace-nowrap`}>
              W-L-T<span className="sr-only">, won, lost and tied</span>
            </th>
            <th className={cell}>Finish</th>
          </tr>
        </thead>
        <tbody>
          {seasons.map((s, i) => (
            <tr key={i} className="border-t border-socal-line align-baseline">
              <th scope="row" className={`${cell} whitespace-nowrap font-semibold`}>{s.season || 'Not dated'}</th>
              <td className={`${cell} whitespace-nowrap text-lg font-extrabold tabular-nums`}>{score(s) || 'Not given'}</td>
              <td className={`${cell} [overflow-wrap:anywhere]`}>{s.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** A coach's own links. The site's name is always shown, so nobody is surprised by where one goes. */
export function TeamLinks({ media }: { media: { id: string; type: string; url: string; caption: string | null }[] }) {
  const links = media.filter((m) => m.type === 'LINK' && /^https:/i.test(m.url));
  if (!links.length) return null;
  return (
    <section>
      <h2 className="text-heading">Team links</h2>
      <ul className="mt-3 divide-y divide-socal-line border-y border-socal-line">
        {links.map((m) => (
          <li key={m.id}>
            <a
              href={m.url}
              target="_blank"
              rel="noopener noreferrer nofollow ugc"
              className="group flex flex-wrap items-baseline justify-between gap-x-6 py-3 [overflow-wrap:anywhere]"
            >
              <span className="font-semibold text-socal-blue group-hover:underline">{m.caption || siteName(m.url)}</span>
              {m.caption && <span className="text-socal-slate">{siteName(m.url)}</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
