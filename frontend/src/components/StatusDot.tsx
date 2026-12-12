export type Status = 'ok' | 'error' | 'pending'
// A dot can also mark work in motion (the accent) or ask for the user.
export type DotStatus = Status | 'running' | 'attention'

const colors: Record<DotStatus, string> = {
  ok: 'bg-emerald-400',
  error: 'bg-red-400',
  pending: 'bg-muted/60',
  running: 'bg-brand',
  attention: 'bg-amber-400 animate-breathe',
}

// A small coloured dot for a real state. Give it a "label" when there is no text beside it, for
// screen readers. Only "attention" moves (a soft ring that breathes): it is the one state that is
// waiting for the user. A check in progress is a still grey dot; work in progress a
// still teal one.
export default function StatusDot({
  status,
  label,
  size = 'md',
}: {
  status: DotStatus
  label?: string
  size?: 'sm' | 'md'
}) {
  return (
    <span
      // Without a label the text beside the dot already says it.
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={`inline-block shrink-0 rounded-full ${size === 'sm' ? 'size-1.5' : 'size-2'} ${colors[status]}`}
    />
  )
}
