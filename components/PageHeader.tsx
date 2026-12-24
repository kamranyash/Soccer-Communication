import { Floodlight, Ridgeline } from './Evening';

/** Evening sky over a strip of turf. A FilterBar placed after it overlaps the turf. */
export default function PageHeader({
  title,
  children,
  actions,
  scene,
}: {
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  /** Region artwork to use in place of the evening skyline. */
  scene?: string;
}) {
  return (
    <div className="on-dark relative overflow-hidden bg-socal-night text-white">
      {scene ? (
        <>
          <img src={scene} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" />
          <div className="absolute inset-0 bg-gradient-to-r from-socal-night/95 via-socal-night/70 to-socal-night/5" />
        </>
      ) : (
        <div className="sky absolute inset-x-0 bottom-8 top-0">
          <Ridgeline low className="h-36 sm:h-[12.5rem]" />
          <Floodlight left={94} className="w-12 sm:w-[4.5rem]" delay={150} />
          <Floodlight left={57} className="w-6 sm:w-8" delay={320} />
        </div>
      )}
      <div className="turf absolute inset-x-0 bottom-0 h-8 border-t-2 border-white/80" />
      <div className="page relative flex flex-wrap items-end justify-between gap-6 pb-28 pt-12 sm:pb-32 sm:pt-16">
        <div className="max-w-3xl [text-shadow:0_1px_14px_rgb(11_22_54/0.55)]">
          <h1 className="text-title">{title}</h1>
          {children && <div className="mt-4 max-w-[56ch] text-lg font-medium leading-normal">{children}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  );
}
