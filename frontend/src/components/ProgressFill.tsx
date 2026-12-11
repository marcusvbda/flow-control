// Filled part of a progress bar. The parent is the track and has to hide the overflow.
export default function ProgressFill({
  percent,
  className = 'bg-brand',
}: {
  percent: number
  className?: string
}) {
  return <div className={`h-full rounded-full ${className}`} style={{ width: `${percent}%` }} />
}
