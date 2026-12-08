export default function Loading({
  className = '',
  classSpinner = 'size-8',
}: {
  className?: string
  classSpinner?: string
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`flex items-center justify-center ${className}`}
    >
      <div className={`relative flex items-center justify-center ${classSpinner}`}>
        <div className="absolute inset-0 rounded-full border-4 border-line" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand border-r-brand/40" />
      </div>
    </div>
  )
}
