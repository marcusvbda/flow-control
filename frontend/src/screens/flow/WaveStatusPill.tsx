import Icon, { circleShapes, progressCircleShapes, warningShapes } from '../../components/Icon'
import Spinner from '../../components/Spinner'
import type { WaveStatus } from './progress'

const styles: Record<WaveStatus, { label: string; className: string }> = {
  completed: {
    label: 'Completed',
    className: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400',
  },
  'in-progress': {
    label: 'In Progress',
    className: 'border-brand/40 bg-brand/10 text-brand-soft',
  },
  todo: { label: 'To Do', className: 'border-muted/40 bg-canvas/60 text-white' },
}

const pill = 'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium'

// The state of a wave, in one place: while a task of it runs, which one, and whether the provider
// is waiting for the user.
export default function WaveStatusPill({
  status,
  running,
  waiting,
}: {
  status: WaveStatus
  // The ids of the tasks of the wave that are running.
  running: string[]
  waiting: boolean
}) {
  if (waiting) {
    return (
      <span role="status" className={`${pill} border-amber-400/60 bg-amber-400/15 text-amber-300`}>
        <Icon className="size-4">{warningShapes}</Icon>
        Needs your attention
      </span>
    )
  }
  if (running.length > 0) {
    return (
      <span role="status" className={`${pill} border-brand/40 bg-brand/10 text-brand-soft`}>
        <Spinner className="size-3.5" />
        Running {running.join(', ')}
      </span>
    )
  }

  const { label, className } = styles[status]

  return (
    <span className={`${pill} ${className}`}>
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
