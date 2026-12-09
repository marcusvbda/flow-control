export default function Loading({
  className = '',
  classSpinner = 'size-8',
  onBrand = false,
}: {
  className?: string
  classSpinner?: string
  // White spinner, to be seen on top of the brand color (inside a primary button).
  onBrand?: boolean
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`flex items-center justify-center ${className}`}
    >
      <div className={`relative flex items-center justify-center ${classSpinner}`}>
        <div
          className={`absolute inset-0 rounded-full border-4 ${onBrand ? 'border-white/30' : 'border-line'}`}
        />
        <div
          className={`absolute inset-0 animate-spin rounded-full border-4 border-transparent ${
            onBrand ? 'border-t-white border-r-white/40' : 'border-t-brand border-r-brand/40'
          }`}
        />
      </div>
    </div>
  )
}
