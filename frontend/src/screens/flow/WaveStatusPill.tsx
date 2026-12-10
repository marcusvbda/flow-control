import Icon, { circleShapes, progressCircleShapes } from '../../components/Icon'
import type { WaveStatus } from './progress'

const styles: Record<WaveStatus, { label: string; className: string }> = {
  completed: {
    label: 'Completed',
    className: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400',
  },
  'in-progress': {
    label: 'In Progress',
    className: 'border-brand/40 bg-brand/10 text-brand',
  },
  todo: { label: 'To Do', className: 'border-muted/40 bg-canvas/60 text-white' },
}

export default function WaveStatusPill({ status }: { status: WaveStatus }) {
  const { label, className } = styles[status]

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${className}`}
    >
      <Icon className="size-4">
        {status === 'completed' ? (
          <path d="m5 12 5 5 9-10" />
        ) : status === 'in-progress' ? (
          progressCircleShapes
        ) : (
          circleShapes
        )}
      </Icon>
      {label}
    </span>
  )
}
