import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Breadcrumb from '../components/Breadcrumb'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon, {
  arrowLeftPath,
  checkCirclePath,
  checkPath,
  clockShapes,
  codePath,
  documentShapes,
  folderPath,
  layersOutlineShapes,
  messagePath,
  terminalPath,
} from '../components/Icon'
import IconTile from '../components/IconTile'
import Loading from '../components/Loading'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import ProgressBar from '../components/ProgressBar'
import ProjectActions from '../components/ProjectActions'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useFlow, type Flow } from '../services/flows'
import { useOpenShell } from '../services/shells'
import { useApproveChanges, useMarkReviewed, useReview } from '../services/review'
import { useRuns } from '../services/run'
import { useChangesStore } from '../stores/changes'
import { flowStats } from './flow/progress'
import DiffView from './review/DiffView'
import FileTree from './review/FileTree'
import ChangeRequests, { emptyChange } from './review/ChangeRequests'
import EmptyState from '../components/EmptyState'

const pill = 'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium'
const green = 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
const amber = 'border-amber-400/50 bg-amber-400/10 text-amber-300'

function ReviewView({ project, flow }: { project: SavedProject; flow: Flow }) {
  const { data: review, isPending, error } = useReview(project.id, flow.id)
  const { data: runs = [] } = useRuns(project.id, flow.id)
  const markReviewed = useMarkReviewed(project.id, flow.id)
  const approve = useApproveChanges(project.id, flow.id)
  const openShell = useOpenShell()
  const [selected, setSelected] = useState('')
  const [approving, setApproving] = useState(false)
  // The window of change requests, and what is being written in it.
  const [requesting, setRequesting] = useState(false)
  const [form, setForm] = useState(emptyChange)
  const drafts = useChangesStore((state) => state.drafts[`${project.id}/${flow.id}`]?.length ?? 0)
  const navigate = useNavigate()
  const flowPath = `/projects/${project.id}/flows/${encodeURIComponent(flow.id)}`

  // While something runs, what it changes appears; and once more when it ends.
  const queryClient = useQueryClient()
  const running = runs.some((run) => run.status === 'running')
  useEffect(() => {
    if (!running) return
    const reload = () => {
      void queryClient.invalidateQueries({ queryKey: ['flows', project.id] })
      void queryClient.invalidateQueries({ queryKey: ['review', project.id, flow.id] })
    }
    reload()
    const timer = setInterval(reload, 3000)
    return () => {
      clearInterval(timer)
      reload()
    }
  }, [running, queryClient, project.id, flow.id])

  const stats = flowStats(flow.waves)
  const files = review?.files ?? []
  // Without a choice, the first that is still to be looked at: the list starts with those.
  const file =
    files.find((item) => item.path === selected) ?? files.find((item) => !item.reviewed) ?? files[0]
  const additions = files.reduce((total, item) => total + item.additions, 0)
  const deletions = files.reduce((total, item) => total + item.deletions, 0)
  const left = files.filter((item) => !item.reviewed).length
  const approved = flow.approved
  // Approving is for the end, with all the tasks done. Which files were viewed does not matter.
  const allowed = stats.finished && !approved && !running
  const blockedBy = approved
    ? undefined
    : !stats.finished
      ? 'Approving opens when all tasks are done.'
      : running
        ? 'Wait for what is running in this flow to finish.'
        : undefined
  const changesBlockedBy = !flow.planVersion
    ? 'This flow has no plan to add the changes to.'
    : running
      ? 'Wait for what is running in this flow to finish.'
      : undefined

  function requestChange(path?: string) {
    // A file is added to what is being written, not instead of it.
    if (path && !form.files.includes(path)) setForm({ ...form, files: [...form.files, path] })
    setRequesting(true)
  }

  return (
    <PageShell
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/', icon: <path d={folderPath} /> },
              { label: project.name, to: `/projects/${project.id}` },
              {
                label: flow.name,
                to: flowPath,
              },
              { label: 'Code Review' },
            ]}
          />
          <ProjectActions projectId={project.id}>
            <Button variant="secondary" onClick={() => navigate(flowPath)} className="px-5 py-2.5">
              <Icon className="size-4">
                <path d={arrowLeftPath} />
              </Icon>
              Back to Flow
            </Button>
          </ProjectActions>
        </div>
      }
    >
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 basis-80 items-start gap-4">
          <div className="hidden sm:block">
            <IconTile>
              <path d={codePath} />
            </IconTile>
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl leading-tight font-bold tracking-tight">Code Review</h1>
            <p className="text-muted">
              Review the implemented changes, tests and results before approving.
            </p>
          </div>
        </div>
        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => requestChange()}
              aria-haspopup="dialog"
              className="px-5 py-2.5"
            >
              <Icon className="size-4">
                <path d={messagePath} />
              </Icon>
              Request changes{drafts > 0 ? ` (${drafts})` : ''}
            </Button>
            {!approved && (
              <Button
                onClick={() => setApproving(true)}
                disabled={!allowed || !review || approve.isPending}
                className="px-5 py-2.5"
              >
                <Icon className="size-4">
                  <path d={checkPath} />
                </Icon>
                Approve changes
              </Button>
            )}
          </div>
          {blockedBy && <p className="text-right text-sm text-muted">{blockedBy}</p>}
        </div>
      </header>

      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <span className={`${pill} ${stats.finished ? green : 'border-line text-white/85'}`}>
          <Icon className="size-4">
            {stats.finished ? <path d={checkCirclePath} /> : clockShapes}
          </Icon>
          {stats.finished ? 'Implementation complete' : 'Implementation in progress'}
        </span>
        <span className={`${pill} ${approved ? green : amber}`}>
          <Icon className="size-4">{approved ? <path d={checkCirclePath} /> : clockShapes}</Icon>
          {approved ? 'Changes approved' : 'Review pending'}
        </span>
        <span className="ml-1 text-sm text-muted">Tasks progress</span>
        <ProgressBar value={stats.percent} className="w-72 max-w-full" />
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-line bg-surface/60 px-4 py-3">
        <span className="flex items-center gap-2">
          <Icon className="size-5 text-brand">{documentShapes}</Icon>
          {files.length} {files.length === 1 ? 'file' : 'files'} changed
        </span>
        <span>
          <span className="font-semibold text-emerald-400">+{additions}</span> additions
        </span>
        <span>
          <span className="font-semibold text-red-400">-{deletions}</span> deletions
        </span>
        <span className="flex items-center gap-2">
          <Icon className="size-5 text-brand">{layersOutlineShapes}</Icon>
          {stats.completed} {stats.completed === 1 ? 'wave' : 'waves'} completed
        </span>
        <Button
          variant="secondary"
          onClick={() => openShell.mutate({ projectId: project.id })}
          disabled={openShell.isPending}
          className="ml-auto px-4! py-1.5! text-sm"
        >
          <Icon className="size-4">
            <path d={terminalPath} />
          </Icon>
          Open in Terminal
        </Button>
      </div>

      {/* With nothing to list, the empty state says it. */}
      {review?.notice && files.length > 0 && (
        <p className="rounded-xl border border-line px-4 py-3 text-muted">{review.notice}</p>
      )}

      {isPending ? (
        <Loading className="py-10" />
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-400">
          Could not load the changes: {error.message}
        </p>
      ) : files.length === 0 ? (
        <EmptyState
          icon={<path d={codePath} />}
          title={review?.notice ? 'No changes to show' : 'No file changed yet'}
          action={
            <Button variant="secondary" onClick={() => navigate(flowPath)} className="px-5 py-2.5">
              <Icon className="size-4">
                <path d={arrowLeftPath} />
              </Icon>
              Back to Flow
            </Button>
          }
        >
          {review?.notice ??
            (running
              ? 'What the tasks change shows up here while they work.'
              : stats.finished
                ? 'The tasks of this flow did not change any file.'
                : 'Run the tasks of this flow: what they change shows up here to be reviewed.')}
        </EmptyState>
      ) : (
        file && (
          <div className="@container min-w-0">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-4 @4xl:grid-cols-[20rem_minmax(0,1fr)]">
              {/* Beside the diff, the list stays in view while a long file scrolls. */}
              <div className="flex min-w-0 flex-col @4xl:sticky @4xl:top-28 @4xl:max-h-[calc(100dvh-8rem-var(--dock-height,0px))]">
                <FileTree
                  files={files}
                  selected={file.path}
                  onSelect={setSelected}
                  readOnly={approved}
                  saving={markReviewed.isPending}
                  onMark={(marked, reviewed, done) => {
                    // It stays on the file that is open.
                    setSelected(file.path)
                    markReviewed.mutate({ files: marked, reviewed }, { onSuccess: done })
                  }}
                />
              </div>
              <DiffView
                key={file.path}
                projectId={project.id}
                flowId={flow.id}
                file={file}
                readOnly={approved}
                saving={markReviewed.isPending}
                onRequestChange={() => requestChange(file.path)}
                onReviewed={(reviewed) => {
                  // It stays on this file, also if it was the one shown by default.
                  setSelected(file.path)
                  markReviewed.mutate({ files: [file], reviewed })
                }}
              />
            </div>
          </div>
        )
      )}

      <ChangeRequests
        projectId={project.id}
        flowId={flow.id}
        open={requesting}
        form={form}
        onForm={setForm}
        files={files.map((item) => item.path)}
        blockedBy={changesBlockedBy}
        onClose={() => setRequesting(false)}
        onAdded={() => navigate(flowPath)}
      />

      <ConfirmDialog
        open={approving}
        tone="primary"
        title="Approve the changes?"
        description={`${files.length === 1 ? '1 file was' : `${files.length} files were`} changed by this flow. Approving marks the flow as completed.`}
        warning={
          [
            left > 0 && `${left} of ${files.length} files are not marked as viewed.`,
            drafts > 0 && 'Your change requests were not added to the plan.',
          ]
            .filter(Boolean)
            .join(' ') || undefined
        }
        confirmLabel="Approve changes"
        onConfirm={() => {
          setApproving(false)
          approve.mutate()
        }}
        onCancel={() => setApproving(false)}
      />
    </PageShell>
  )
}

export default function Review() {
  const { projectId = '', flowId = '' } = useParams()
  const { data } = useBootstrap()
  const project = data?.projects?.find((item) => item.id === projectId)
  const { data: flow, isPending } = useFlow(project ? projectId : '', flowId)

  if (!project) {
    return <NotFound message="Project not found" />
  }
  if (isPending) {
    return <Loading className="h-dvh" />
  }
  if (!flow) {
    return <NotFound message="Flow not found" />
  }

  // "key": opening another flow starts with its own state.
  return <ReviewView key={flow.id} project={project} flow={flow} />
}
