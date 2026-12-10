export type Status = 'ok' | 'error' | 'pending'
// A dot can also ask for the user.
export type DotStatus = Status | 'attention'

const colors: Record<DotStatus, string> = {
  ok: 'bg-emerald-400',
  error: 'bg-red-500',
  pending: 'bg-muted',
  attention: 'bg-amber-400',
}

// Small colored dot. Give it a "label" when there is no text beside it, for screen readers.
// While pending, or asking for attention, the dot pulses and a ring spreads out from it.
export default function StatusDot({ status, label }: { status: DotStatus; label?: string }) {
  const pulses = status === 'pending' || status === 'attention'
  return (
    <span
      // Without a label the text beside the dot already says it.
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className="relative inline-flex size-2.5 shrink-0"
    >
      {pulses && (
        <span
          aria-hidden="true"
          className={`absolute inline-flex size-full animate-ping rounded-full opacity-75 ${colors[status]}`}
        />
      )}
      <span
        className={`relative inline-flex size-full rounded-full ${colors[status]} ${pulses ? 'animate-pulse' : ''}`}
      />
    </span>
  )
}
