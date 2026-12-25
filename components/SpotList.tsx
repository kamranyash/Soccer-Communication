import type { Spot } from '@/lib/queries';
import { POST_LIST, SpotCard } from './cards';

const SHOWN = 10;

/** Tryouts and guest spots, with the later ones folded away so the page stays short on a phone. */
export default function SpotList({ items, className = '' }: { items: Spot[]; className?: string }) {
  const rows = (spots: Spot[]) =>
    spots.map((spot) => (
      <li key={spot.id}>
        <SpotCard spot={spot} as="h3" />
      </li>
    ));
  // Folding away one or two would only add a click.
  const cut = items.length > SHOWN + 2 ? SHOWN : items.length;
  return (
    <>
      <ul className={`${className} ${POST_LIST}`}>{rows(items.slice(0, cut))}</ul>
      {cut < items.length && (
        <details className="group">
          <summary className="btn-outline mt-5 cursor-pointer list-none group-open:hidden [&::-webkit-details-marker]:hidden">
            Show {items.length - cut} more
          </summary>
          <ul className={`${POST_LIST} border-t-0`}>{rows(items.slice(cut))}</ul>
        </details>
      )}
    </>
  );
}
