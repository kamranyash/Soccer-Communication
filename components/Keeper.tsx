import { LogoMark } from './Logo';

type Mood = 'ready' | 'diving' | 'beaten';

/** Where the left glove goes, in percent of the bear's width. The right one mirrors it. */
const GLOVES: Record<Mood, string> = {
  ready: 'translate(-62%, 52%) rotate(-24deg)',
  diving: 'translate(6%, -72%) rotate(-6deg)',
  beaten: 'translate(47%, 40%) rotate(20deg)',
};

function Glove() {
  return (
    <svg viewBox="0 0 44 54" className="w-full" aria-hidden="true">
      <g stroke="#0B1636" strokeWidth="11" strokeLinecap="round" fill="none">
        <path d="M11 24V11M19 22V7.5M27 22V7.5M35 24V11M8 36 4.5 27" transform="translate(1.5 0)" />
      </g>
      <rect x="6" y="19" width="34" height="33" rx="8" fill="#0B1636" />
      <g stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M11 24V11M19 22V7.5M27 22V7.5M35 24V11M8 36 4.5 27" transform="translate(1.5 0)" />
      </g>
      <rect x="8.5" y="21" width="29" height="20" rx="6" fill="#fff" />
      <rect x="8.5" y="42" width="29" height="7.5" rx="2" fill="#1A56DB" />
    </svg>
  );
}

/** The Ball Bear in goal. It can't look when it's beaten. */
export default function Keeper({ mood = 'ready' }: { mood?: Mood }) {
  return (
    <div className="relative" aria-hidden="true">
      <LogoMark className="w-full" />
      {[1, -1].map((side) => (
        <div key={side} className="absolute inset-x-0 top-0" style={{ transform: `scaleX(${side})` }}>
          <div className="w-[36%] transition-transform duration-300 ease-out" style={{ transform: GLOVES[mood] }}>
            <Glove />
          </div>
        </div>
      ))}
    </div>
  );
}
