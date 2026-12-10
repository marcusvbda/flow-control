import TerminalPanel from './TerminalPanel'

// The terminal where the provider plans the flow. (The terminal of a task is inside the dialog of
// the task.)
export default function PlanTerminal({
  projectId,
  flowId,
  runId,
  running,
  waiting,
  replanning,
  onStop,
}: {
  projectId: string
  flowId: string
  runId: string
  // False when the provider failed: the output stays, to be read.
  running: boolean
  // The provider is waiting for the user.
  waiting: boolean
  // There already was a plan.
  replanning: boolean
  onStop: () => void
}) {
  return (
    <TerminalPanel
      title={
        !running
          ? 'The provider stopped with an error'
          : waiting
            ? 'Waiting for you: answer in the terminal'
            : replanning
              ? 'Replanning in progress'
              : 'Planning in progress'
      }
      status={!running ? 'error' : waiting ? 'attention' : 'ok'}
      projectId={projectId}
      flowId={flowId}
      runId={runId}
      running={running}
      onStop={onStop}
    />
  )
}
