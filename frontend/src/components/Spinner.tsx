// A small turning circle, for something that is working. The text beside it says what.
export default function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-brand/30 border-t-brand ${className}`}
    />
  )
}
