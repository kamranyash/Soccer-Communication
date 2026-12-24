import { Floodlight, Ridgeline } from './Evening';

/** Artwork across the top of a detail page. Put a `-mt-24` page block after it. */
export default function Banner({ scene, turf, children }: { scene?: string | null; turf?: boolean; children?: React.ReactNode }) {
  return (
    <div className="relative h-60 overflow-hidden sm:h-80">
      {turf ? (
        <div className="turf absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-socal-night/45 to-transparent" />
        </div>
      ) : scene ? (
        <img src={scene} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_82%]" />
      ) : (
        <div className="sky absolute inset-0">
          <Ridgeline low className="bottom-12 h-36 sm:h-[12.5rem]" />
          <Floodlight left={92} className="bottom-12 w-12 sm:w-16" delay={150} />
          <div className="turf absolute inset-x-0 bottom-0 h-12 border-t-2 border-white/80" />
        </div>
      )}
      {children}
    </div>
  );
}
