import ConfirmDialog from '../../components/ConfirmDialog'
import type { RunStatus } from '../../services/actions'

// Stopping "Run All Waves" is always confirmed. While a task is being done, the user chooses to
// stop now, or to let it be the last one.
export default function StopAllDialog({
  run,
  onStop,
  onFinish,
  onCancel,
}: {
  // The run to stop. Without one, the dialog is closed.
  run?: RunStatus
  onStop: () => void
  onFinish: () => void
  onCancel: () => void
}) {
  const task = run?.task
  return (
    <ConfirmDialog
      open={run !== undefined}
      title={run?.finishing ? 'Stop now?' : 'Stop all waves?'}
      description={
        !task
          ? 'No other task will be started.'
          : run.finishing
            ? `The run is going to stop after task ${task}. Do you want to stop it now instead?`
            : `Task ${task} is running. Stop now, or finish this task and do not start the next one?`
      }
      warning={
        task
          ? `Stopping now closes the terminal of task ${task}. If it is not done, it goes back to To Do. What it already changed in the code stays.`
          : undefined
      }
      confirmLabel={task ? 'Stop now' : 'Stop'}
      other={
        task && !run.finishing ? { label: 'Finish current task', onClick: onFinish } : undefined
      }
      onConfirm={onStop}
      onCancel={onCancel}
    />
  )
}
