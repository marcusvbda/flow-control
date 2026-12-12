// How far a flow is, as a ring that fills: read at a glance down a list, where a row of bars
// would all look alike. A check takes its place when it is complete.
export default function ProgressRing({
  percent,
  done = false,
  className = 'size-9',
}: {
  percent: number
  // Accepted: the ring is closed and holds a check.
  done?: boolean
  className?: string
}) {
  const radius = 15
  const length = 2 * Math.PI * radius
  const full = done || percent >= 100

  return (
    <span
      role="img"
      aria-label={done ? 'Completed' : `${percent}% done`}
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    >
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3" className="stroke-white/8" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - Math.min(percent, 100) / 100)}
          className={`transition-[stroke-dashoffset] duration-700 ease-out-soft motion-reduce:transition-none ${full ? 'stroke-emerald-400' : 'stroke-brand'}`}
        />
      </svg>
      {full ? (
        <svg
          viewBox="0 0 24 24"
          className="relative size-[45%] text-emerald-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <span className="relative text-[0.6rem] font-semibold text-ink-2 tabular-nums">
          {percent}
        </span>
      )}
    </span>
  )
}
