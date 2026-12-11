import { useId, useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/Button'
import CollapsibleMarkdown from '../../components/CollapsibleMarkdown'
import ConfirmDialog from '../../components/ConfirmDialog'
import Icon, { boltPath, chevronDownPath, playPath, warningShapes } from '../../components/Icon'
import Loading from '../../components/Loading'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import { activeRunsWarning, fetchActiveRuns, type RunStatus } from '../../services/actions'
import type { SavedProject } from '../../services/bootstrap'
import { useActionRuns, useStartAction, useStopActionRun } from '../../services/run'
import { useSaveRunChoice, type RunChoice } from '../../services/runOptions'
import { useSavedActions } from '../../services/savedActions'
import NoProvider from '../flow/NoProvider'
import RunSettings from '../flow/RunSettings'
import TerminalPanel from '../flow/TerminalPanel'
import { useRunChoice } from '../flow/useRunChoice'
import { useWorkingProviders } from '../flow/useWorkingProviders'
import { actionText } from '../actions/actionText'

const outcomes: Record<RunStatus['status'], { label: string; dot: 'ok' | 'error' | 'pending' }> = {
  running: { label: 'Running', dot: 'pending' },
  done: { label: 'Finished', dot: 'ok' },
  failed: { label: 'Stopped with an error', dot: 'error' },
}

// The choice of the list that is not a saved action: a text written for this time. No action has
// an empty id.
const CUSTOM = ''

// What was chosen to run. It stays when the window is closed.
interface Draft {
  // The id of the action, CUSTOM, or null while nothing was chosen.
  selected: string | null
  // The text of "Custom".
  text: string
}

// The flow that the actions are run on, from its screen.
interface ActionFlow {
  id: string
  name: string
}

// Inside the window: what to run, with what, and the terminals of what was run.
function ActionRunner({
  project,
  flow,
  draft,
  onDraft,
}: {
  project: SavedProject
  flow?: ActionFlow
  draft: Draft
  onDraft: (draft: Draft) => void
}) {
  const { data: actions = [], isPending, error } = useSavedActions()
  const { data: runs = [] } = useActionRuns(project.id, flow?.id)
  const startAction = useStartAction(project.id, flow?.id)
  const stopRun = useStopActionRun(project.id, flow?.id)
  const { providers, working, checking, lastRun } = useWorkingProviders()
  const [picked, setPicked] = useState<RunChoice | null>(null)
  const saveRunChoice = useSaveRunChoice()
  const { choice, options, loading } = useRunChoice(picked ?? lastRun, working)
  // The first action, if nothing was chosen (or what was chosen is gone). With none, "Custom".
  const action =
    draft.selected === CUSTOM
      ? undefined
      : (actions.find((item) => item.id === draft.selected) ?? actions[0])
  const nothingToRun = !action && !draft.text.trim()
  // Running the provider can change the code and costs, so it is confirmed first.
  const [asking, setAsking] = useState<{ warning?: string } | null>(null)
  const selectId = useId()

  async function ask() {
    // If it cannot be known what is running, the question is asked all the same.
    setAsking({ warning: activeRunsWarning(await fetchActiveRuns().catch(() => [])) })
  }

  function confirmRun() {
    setAsking(null)
    const what = action ? { actionId: action.id } : { content: draft.text.trim() }
    startAction.mutate({ what, choice })
  }

  const labelOf = (value: string, list: { value: string; label: string }[] | undefined) =>
    list?.find((item) => item.value === value)?.label ?? 'default'
  const providerName = working.find((item) => item.id === choice.providerId)?.name ?? 'The provider'

  return (
    <div className="mt-4 flex min-w-0 flex-col gap-4">
      {isPending ? (
        <Loading className="py-6" />
      ) : error ? (
        <p role="alert" className="text-red-400">
          Could not load the actions: {error.message}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor={selectId} className="text-sm font-medium">
              Action
            </label>
            <div className="relative flex items-center rounded-xl border border-line bg-surface/60 focus-within:border-brand">
              <select
                id={selectId}
                value={action?.id ?? CUSTOM}
                onChange={(event) => onDraft({ ...draft, selected: event.target.value })}
                className="w-full min-w-0 cursor-pointer appearance-none bg-transparent py-3 pr-10 pl-4 font-medium [color-scheme:dark] outline-none"
              >
                {actions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
                <option value={CUSTOM}>Custom</option>
              </select>
              <Icon className="pointer-events-none absolute right-4 size-4">
                <path d={chevronDownPath} />
              </Icon>
            </div>
            {action ? (
              // What will be run. "key": another action starts collapsed.
              <CollapsibleMarkdown
                key={action.id}
                collapsedHeight={96}
                scrollClassName="max-h-[clamp(8rem,calc(100dvh-30rem),20rem)] pr-2"
                className={`rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-white/85 ${actionText}`}
              >
                {action.content}
              </CollapsibleMarkdown>
            ) : (
              <>
                <MarkdownEditor
                  label="Instructions"
                  value={draft.text}
                  onChange={(text) => onDraft({ selected: CUSTOM, text })}
                  previewClassName={actionText}
                  placeholder={
                    'What should the AI do?\n\nYou can use **markdown**: lists, links, code...'
                  }
                />
                <p className="text-sm text-muted">
                  Runs only this time. To use it again,{' '}
                  <Link to="/actions" className="text-brand hover:underline">
                    save it as an action
                  </Link>
                  .
                </p>
              </>
            )}
          </div>

          {checking ? (
            <Loading className="h-14" />
          ) : working.length === 0 ? (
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
                disabled={startAction.isPending || nothingToRun}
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
            title={`${run.title} · ${run.waiting ? 'Waiting for you' : outcomes[run.status].label}`}
            status={run.waiting ? 'attention' : outcomes[run.status].dot}
            projectId={project.id}
            flowId={flow?.id}
            runId={run.id}
            running={run.status === 'running'}
            onStop={() => stopRun.mutate(run.id)}
          />
        ) : (
          <div
            key={run.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3"
          >
            <p className="min-w-0 wrap-anywhere">
              {run.title} · {outcomes[run.status].label}
            </p>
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
        title={`Run ${action?.name ?? 'this custom action'}?`}
        description={`${providerName} will carry out this action on ${flow ? `${flow.name} of ${project.name}, with the flow and its tasks as context` : project.name}, and may change its code. It may ask for permission in the terminal. Model: ${labelOf(choice.model, options?.models)}. Effort: ${labelOf(choice.effort, options?.efforts)}.`}
        warning={asking?.warning}
        confirmLabel={asking?.warning ? 'Run anyway' : 'Run action'}
        onConfirm={confirmRun}
        onCancel={() => setAsking(null)}
      />
    </div>
  )
}

// Runs one of the actions of the user on the project, or on one of its flows, from its screen.
// What is running goes on when the window is closed, and the button says so.
export default function RunAction({ project, flow }: { project: SavedProject; flow?: ActionFlow }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>({ selected: null, text: '' })
  const { data: runs = [] } = useActionRuns(project.id, flow?.id)
  const running = runs.filter((run) => run.status === 'running')
  const waiting = running.some((run) => run.waiting)

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`ml-auto max-w-full min-w-0 px-5 py-3 max-sm:px-3 ${waiting ? 'border-amber-400! bg-amber-400/10 text-amber-300' : 'border-brand/60'}`}
      >
        {waiting ? (
          <Icon className="size-5 shrink-0">{warningShapes}</Icon>
        ) : running.length > 0 ? (
          <Spinner className="size-5 shrink-0" />
        ) : (
          <Icon className="size-5 shrink-0 text-brand">
            <path d={boltPath} />
          </Icon>
        )}
        <span className="min-w-0 truncate">
          {waiting
            ? 'Action needs your attention'
            : running.length === 0
              ? 'Run Action'
              : running.length === 1
                ? `Running: ${running[0].title}`
                : `Running ${running.length} actions`}
        </span>
      </Button>

      <Modal open={open} extraWide title="Run action" onClose={() => setOpen(false)}>
        <ActionRunner project={project} flow={flow} draft={draft} onDraft={setDraft} />
      </Modal>
    </>
  )
}
