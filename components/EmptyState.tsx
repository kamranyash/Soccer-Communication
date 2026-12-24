import Shirt from './Shirt';

export default function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="card mt-8 flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
      {/* An empty shirt, as on the homepage field. */}
      <span className="turf flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl" aria-hidden="true">
        <Shirt className="h-24 w-24" />
      </span>
      <div>
        <h2 className="text-heading">{title}</h2>
        <p className="mt-2 max-w-[55ch] text-socal-slate">{children}</p>
        {action && <div className="mt-5 flex flex-wrap gap-3">{action}</div>}
      </div>
    </div>
  );
}
