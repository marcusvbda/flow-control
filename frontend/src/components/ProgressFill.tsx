// Filled part of a progress bar. The parent is the track and has to hide the overflow.
// It eases to a new value, so progress that the provider writes is seen moving forward.
export default function ProgressFill({
  percent,
  className = 'bg-brand',
}: {
  percent: number
  className?: string
}) {
  return (
    <div
      className={`h-full rounded-full transition-[width] duration-600 ease-out-soft motion-reduce:transition-none ${className}`}
      style={{ width: `${percent}%` }}
    />
  )
}
