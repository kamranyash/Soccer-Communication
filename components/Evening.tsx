/** Saddleback and the treeline at last light. Sits at the bottom of a `sky` parent. */
export function Ridgeline({ className = 'h-[17rem]', low = false }: { className?: string; low?: boolean }) {
  return (
    <img
      src={low ? '/scenes/evening-low.svg' : '/scenes/evening.svg'}
      alt=""
      width={1600}
      height={low ? 200 : 340}
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full object-cover object-bottom ${className}`}
    />
  );
}

/** A field light. `left` is where the pole stands, in percent. */
export function Floodlight({ left, className, delay = 0 }: { left: number; className: string; delay?: number }) {
  return (
    <div
      className={`pointer-events-none absolute bottom-0 aspect-[100/260] -translate-x-1/2 ${className}`}
      style={{ left: `${left}%` }}
      aria-hidden="true"
    >
      <div
        className="lamp absolute left-1/2 top-[8%] aspect-square w-[420%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={
          {
            '--delay': `${delay}ms`,
            background: 'radial-gradient(closest-side, rgb(255 246 214 / .8), rgb(255 238 180 / .28) 28%, transparent)',
          } as React.CSSProperties
        }
      />
      <svg viewBox="0 0 100 260" className="relative h-full w-full">
        <path d="M47.5 262 48.5 40h3l1 222Z" fill="#0B1636" />
        <path d="M12 6h76v32H12Z" fill="#0B1636" />
        <g className="lamp" style={{ '--delay': `${delay}ms` } as React.CSSProperties} fill="#FFFBEA">
          {[21, 40, 60, 79].flatMap((x) => [14, 29.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6.2" />))}
        </g>
      </svg>
    </div>
  );
}
