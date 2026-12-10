import TerminalPanel from './TerminalPanel'

// The terminal where the provider plans the flow. (The terminal of a task is inside the dialog of
// the task.)
export default function PlanTerminal({
  projectId,
  flowId,
  runId,
  running,
  replanning,
  onStop,
}: {
  projectId: string
  flowId: string
  runId: string
  // False when the provider failed: the output stays, to be read.
  running: boolean
  // There already was a plan.
  replanning: boolean
  onStop: () => void
}) {
  return (
    <TerminalPanel
      title={
        !running
          ? 'The provider stopped with an error'
          : replanning
            ? 'Replanning in progress'
            : 'Planning in progress'
      }
      status={running ? 'ok' : 'error'}
      projectId={projectId}
      flowId={flowId}
      runId={runId}
      running={running}
      onStop={onStop}
    />
  )
}
