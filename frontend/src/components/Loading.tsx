// Something is being loaded: a turning ring in the middle of the room it will take.
export default function Loading({
  className = '',
  classSpinner = 'size-6',
  onBrand = false,
}: {
  className?: string
  classSpinner?: string
  // Dark spinner, to be seen on top of the brand color (inside a primary button).
  onBrand?: boolean
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`flex animate-fade items-center justify-center ${className}`}
    >
      <span
        className={`inline-block animate-spin rounded-full border-2 ${
          onBrand ? 'border-on-brand/25 border-t-on-brand' : 'border-white/10 border-t-brand-soft'
        } ${classSpinner}`}
      />
    </div>
  )
}
