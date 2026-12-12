import Pill from '../../components/Pill'
import { checkPath, progressCircleShapes, warningShapes } from '../../components/Icon'
import type { WaveStatus } from './progress'

// The state of a wave, in one place: while a task of it runs, which one, and whether the provider
// is waiting for the user. A wave that has not started says nothing: its count already does.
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
      <Pill tone="urgent" icon={warningShapes} role="status">
        Needs you
      </Pill>
    )
  }
  if (running.length > 0) {
    return (
      <Pill tone="brand" spinning role="status">
        Running {running.join(', ')}
      </Pill>
    )
  }
  if (status === 'completed') {
    return (
      <Pill tone="done" icon={<path d={checkPath} />}>
        Done
      </Pill>
    )
  }
  if (status === 'in-progress') {
    return <Pill icon={progressCircleShapes}>In progress</Pill>
  }
  return null
}
