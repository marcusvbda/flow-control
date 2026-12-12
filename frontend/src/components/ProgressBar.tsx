import ProgressFill from './ProgressFill'

// Progress from 0 to 100, with the percentage next to the bar. Teal-green when complete.
export default function ProgressBar({
  value,
  label = true,
  className = '',
}: {
  value: number
  // The percentage beside the bar. Off where a count beside it already says it.
  label?: boolean
  className?: string
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={`${value}% done`}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8"
      >
        <ProgressFill percent={value} className={value >= 100 ? 'bg-emerald-400' : 'bg-brand'} />
      </div>
      {label && (
        <span className="w-9 shrink-0 text-right text-xs font-medium text-ink-2 tabular-nums">
          {value}%
        </span>
      )}
    </div>
  )
}
