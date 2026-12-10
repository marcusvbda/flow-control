import { useState } from 'react'
import Button from '../../components/Button'
import ConfirmDialog from '../../components/ConfirmDialog'
import Icon, { messagePath, playPath, warningShapes } from '../../components/Icon'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import { activeRunsWarning, fetchActiveRuns, type RunStatus } from '../../services/actions'
import { useStartRun, useStopRun } from '../../services/run'
import { useSaveRunChoice, type RunChoice } from '../../services/runOptions'
import { actionText } from '../actions/actionText'
import NoProvider from '../flow/NoProvider'
import RunSettings from '../flow/RunSettings'
import TerminalPanel from '../flow/TerminalPanel'
import { useRunChoice } from '../flow/useRunChoice'
import { useWorkingProviders } from '../flow/useWorkingProviders'

const outcomes: Record<RunStatus['status'], { label: string; dot: 'ok' | 'error' | 'pending' }> = {
  running: { label: 'Running', dot: 'pending' },
  done: { label: 'Finished', dot: 'ok' },
  failed: { label: 'Stopped with an error', dot: 'error' },
}

// Inside the window: what should change, with what, and the terminal of the provider doing it.
function Request({
  projectId,
  flowId,
  runs,
  allowed,
  text,
  onText,
}: {
  projectId: string
  flowId: string
  runs: RunStatus[]
  // Whether a new request can be made now.
  allowed: boolean
  text: string
  onText: (text: string) => void
}) {
  const startRun = useStartRun(projectId, flowId)
  const stopRun = useStopRun(projectId, flowId)
  const { providers, working, checking, lastRun } = useWorkingProviders()
  const [picked, setPicked] = useState<RunChoice | null>(null)
  const saveRunChoice = useSaveRunChoice()
  const { choice, options, loading } = useRunChoice(picked ?? lastRun, working)
  // Running the provider changes the code and costs, so it is confirmed first.
  const [asking, setAsking] = useState<{ warning?: string } | null>(null)
  const running = runs.some((run) => run.status === 'running')

  async function ask() {
    // If it cannot be known what is running, the question is asked all the same.
    setAsking({ warning: activeRunsWarning(await fetchActiveRuns().catch(() => [])) })
  }

  function confirmRun() {
    setAsking(null)
    startRun.mutate(
      { kind: 'changes', target: '', choice, feedback: text.trim() },
      { onSuccess: () => onText('') },
    )
  }

  const labelOf = (value: string, list: { value: string; label: string }[] | undefined) =>
    list?.find((item) => item.value === value)?.label ?? 'default'
  const providerName = working.find((item) => item.id === choice.providerId)?.name ?? 'The provider'

  return (
    <div className="mt-4 flex min-w-0 flex-col gap-4">
      {!running && (
        <>
          <MarkdownEditor
            label="What should change"
            value={text}
            onChange={onText}
            previewClassName={actionText}
            placeholder={'What should the AI change?\n\nName the files and what you expected.'}
          />
          {checking ? null : working.length === 0 ? (
            <NoProvider hasProviders={providers.length > 0} />
          ) : (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <RunSettings
                providers={working}
                choice={choice}
                options={options}
                loading={loading}
                onChange={(next) => {
                  setPicked(next)
                  saveRunChoice.mutate(next)
                }}
              />
              <Button
                onClick={() => void ask()}
                disabled={!allowed || startRun.isPending || !text.trim() || !choice.providerId}
                className="ml-auto px-6 py-2.5 max-sm:px-3"
              >
                <Icon className="size-4">
                  <path d={playPath} />
                </Icon>
                Run
              </Button>
            </div>
          )}
        </>
      )}

      {/* The newest first. */}
      {[...runs].reverse().map((run) =>
        run.terminal ? (
          <TerminalPanel
            key={run.id}
            title={`Requested changes · ${run.waiting ? 'Waiting for you' : outcomes[run.status].label}`}
            status={run.waiting ? 'attention' : outcomes[run.status].dot}
            projectId={projectId}
            flowId={flowId}
            runId={run.id}
            running={run.status === 'running'}
            onStop={() => stopRun.mutate(run.id)}
          />
        ) : (
          <div
            key={run.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3"
          >
            <p className="min-w-0">Requested changes · {outcomes[run.status].label}</p>
            <Button
              variant="secondary"
              onClick={() => stopRun.mutate(run.id)}
              className="px-5 py-2"
            >
              {run.status === 'running' ? 'Stop' : 'Clear'}
            </Button>
          </div>
        ),
      )}

      <ConfirmDialog
        open={asking !== null}
        tone="primary"
        title="Request these changes?"
        description={`${providerName} will change the code of your project as you wrote. It may ask for permission in the terminal. Model: ${labelOf(choice.model, options?.models)}. Effort: ${labelOf(choice.effort, options?.efforts)}.`}
        warning={asking?.warning}
        confirmLabel={asking?.warning ? 'Run anyway' : 'Request changes'}
        onConfirm={confirmRun}
        onCancel={() => setAsking(null)}
      />
    </div>
  )
}

// The button of the review that asks for changes, and its window. What is running goes on when
// the window is closed, and the button says so.
export default function RequestChanges({
  projectId,
  flowId,
  runs,
  allowed,
}: {
  projectId: string
  flowId: string
  // The runs of requested changes of the flow.
  runs: RunStatus[]
  allowed: boolean
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const running = runs.some((run) => run.status === 'running')
  const waiting = runs.some((run) => run.waiting)

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        disabled={!allowed && !running}
        aria-haspopup="dialog"
        className={`px-5 py-2.5 ${waiting ? 'border-amber-400! bg-amber-400/10 text-amber-300' : ''}`}
      >
        {waiting ? (
          <Icon className="size-4">{warningShapes}</Icon>
        ) : running ? (
          <Spinner />
        ) : (
          <Icon className="size-4">
            <path d={messagePath} />
          </Icon>
        )}
        {waiting ? 'Needs your attention' : running ? 'Changing...' : 'Request changes'}
      </Button>

      <Modal open={open} extraWide title="Request changes" onClose={() => setOpen(false)}>
        <Request
          projectId={projectId}
          flowId={flowId}
          runs={runs}
          allowed={allowed}
          text={text}
          onText={setText}
        />
      </Modal>
    </>
  )
}
