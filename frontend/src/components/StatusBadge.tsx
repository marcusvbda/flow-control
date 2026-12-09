import StatusDot, { type Status } from './StatusDot'

const styles: Record<Status, string> = {
  ok: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400',
  error: 'border-red-400/30 bg-red-400/10 text-red-400',
  pending: 'border-muted/30 bg-muted/10 text-muted',
}

const labels: Record<Status, string> = {
  ok: 'Online',
  error: 'Offline',
  pending: 'Checking',
}

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium ${styles[status]}`}
    >
      <StatusDot status={status} />
      {labels[status]}
    </span>
  )
}
