export type Status = 'ok' | 'error' | 'pending'

const colors: Record<Status, string> = {
  ok: 'bg-emerald-400',
  error: 'bg-red-500',
  pending: 'bg-muted',
}

// Small colored dot. Give it a "label" when there is no text beside it, for screen readers.
// While pending, the dot pulses and a ring spreads out from it.
export default function StatusDot({ status, label }: { status: Status; label?: string }) {
  const pending = status === 'pending'
  return (
    <span
      // Without a label the text beside the dot already says it.
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className="relative inline-flex size-2.5 shrink-0"
    >
      {pending && (
        <span
          aria-hidden="true"
          className="absolute inline-flex size-full animate-ping rounded-full bg-muted opacity-75"
        />
      )}
      <span
        className={`relative inline-flex size-full rounded-full ${colors[status]} ${pending ? 'animate-pulse' : ''}`}
      />
    </span>
  )
}
