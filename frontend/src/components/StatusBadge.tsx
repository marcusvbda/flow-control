import StatusDot, { type Status } from './StatusDot'

const styles: Record<Status, string> = {
  ok: 'text-emerald-300',
  error: 'text-red-300',
  pending: 'text-muted',
}

const labels: Record<Status, string> = {
  ok: 'Online',
  error: 'Offline',
  pending: 'Checking',
}

// Whether a provider answers: a dot and a word, no box (the dot already carries the colour).
export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${styles[status]}`}>
      <StatusDot status={status} />
      {labels[status]}
    </span>
  )
}
