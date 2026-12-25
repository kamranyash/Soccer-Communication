/** One part of a profile: what it is on the left, the fields on the right. */
export default function Section({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-5 border-t border-socal-line pt-8 first:border-0 first:pt-0 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-heading">{title}</h2>
        {note && <p className="mt-2 max-w-[60ch] leading-snug text-socal-slate">{note}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}
