import Link from 'next/link';
import Photo from '../Photo';
import { REGIONS } from '@/lib/options';
import type { PhotoId } from '@/lib/photos';

const NORTH_TO_SOUTH: [slug: string, name: string][] = [
  ['ventura-central-coast', 'Central Coast'],
  ['los-angeles', 'Los Angeles'],
  ['inland-empire', 'Inland Empire'],
  ['orange-county', 'Orange County'],
  ['san-diego', 'San Diego'],
];

/** On wide screens the one you point at opens. Phones get the names and numbers. */
export default function RegionStrips({ tryoutsIn }: { tryoutsIn: Record<string, number> }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2 sm:mt-7 lg:h-[27rem] lg:flex-nowrap lg:gap-2.5">
      {NORTH_TO_SOUTH.map(([slug, name]) => {
        const region = REGIONS.find((r) => r.slug === slug)!;
        const count = tryoutsIn[region.name] ?? 0;
        return (
          <li
            key={slug}
            className="lg:min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out lg:focus-within:flex-[2] lg:hover:flex-[2] motion-reduce:transition-none"
          >
            <Link
              href={`/tryouts/${slug}`}
              className="group relative flex h-full min-h-11 items-center gap-2 rounded-lg bg-socal-mist px-3.5 py-2 lg:block lg:overflow-hidden lg:rounded-2xl lg:bg-socal-night lg:p-0"
            >
              <span className="hidden lg:contents">
                <Photo id={slug as PhotoId} sizes="40rem" className="absolute inset-0" />
                <span className="absolute inset-0 bg-gradient-to-t from-socal-night via-socal-night/45 via-35% to-transparent to-70%" />
              </span>
              <span className="contents lg:absolute lg:inset-x-0 lg:bottom-0 lg:block lg:p-5 lg:text-white">
                <h3 className="text-[1.0625rem] tracking-tight lg:whitespace-nowrap lg:text-[1.375rem]">{name}</h3>
                <span className="text-socal-slate lg:mt-1 lg:block lg:whitespace-nowrap lg:text-white">
                  {count || <span className="hidden lg:inline">No</span>}
                  <span className={count ? 'sr-only lg:not-sr-only' : 'hidden lg:inline'}> {count === 1 ? 'tryout' : 'tryouts'}</span>
                  {!count && <span className="hidden lg:inline"> posted yet</span>}
                </span>
                <span className="hidden max-h-0 truncate text-white opacity-0 transition-[max-height,opacity] duration-500 group-hover:max-h-8 group-hover:opacity-100 group-focus-visible:max-h-8 group-focus-visible:opacity-100 lg:block">
                  {region.cities.join(', ')}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
