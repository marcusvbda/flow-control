import ProgressFill from './ProgressFill'

// Progress from 0 to 100, with the percentage next to the bar. Green when complete.
export default function ProgressBar({
  value,
  className = '',
}: {
  value: number
  className?: string
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-line"
      >
        <ProgressFill percent={value} className={value >= 100 ? 'bg-emerald-400' : 'bg-brand'} />
      </div>
      <span className="w-12 text-right font-medium">{value}%</span>
    </div>
  )
}
