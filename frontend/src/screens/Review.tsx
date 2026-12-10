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
import { useOpenProjectTerminal } from '../services/projects'
import { useApproveChanges, useMarkReviewed, useReview } from '../services/review'
import { useRuns } from '../services/run'
import { flowStats } from './flow/progress'
import DiffView from './review/DiffView'
import FileTree from './review/FileTree'
import RequestChanges from './review/RequestChanges'

const pill = 'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium'
const green = 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
const amber = 'border-amber-400/50 bg-amber-400/10 text-amber-300'

function ReviewView({ project, flow }: { project: SavedProject; flow: Flow }) {
  const { data: review, isPending, error } = useReview(project.id, flow.id)
  const { data: runs = [] } = useRuns(project.id, flow.id)
  const markReviewed = useMarkReviewed(project.id, flow.id)
  const approve = useApproveChanges(project.id, flow.id)
  const openTerminal = useOpenProjectTerminal(project.id)
  const [selected, setSelected] = useState('')
  const [approving, setApproving] = useState(false)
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
  const file = files.find((item) => item.path === selected) ?? files[0]
  const additions = files.reduce((total, item) => total + item.additions, 0)
  const deletions = files.reduce((total, item) => total + item.deletions, 0)
  const left = files.filter((item) => !item.reviewed).length
  const approved = flow.approved
  // Approving and asking for changes are for the end, with all the tasks done.
  const allowed = stats.finished && !approved && !running
  const blockedBy = approved
    ? undefined
    : !stats.finished
      ? 'Approving and requesting changes open when all tasks are done.'
      : running
        ? 'Wait for what is running in this flow to finish.'
        : left > 0
          ? `Mark every file as reviewed to approve (${left} left).`
          : undefined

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
        {!approved && (
          <div className="ml-auto flex flex-col items-end gap-2">
            <div className="flex flex-wrap justify-end gap-3">
              <RequestChanges
                projectId={project.id}
                flowId={flow.id}
                runs={runs.filter((run) => run.kind === 'changes')}
                allowed={allowed}
              />
              <Button
                onClick={() => setApproving(true)}
                disabled={!allowed || left > 0 || !review || approve.isPending}
                className="px-5 py-2.5"
              >
                <Icon className="size-4">
                  <path d={checkPath} />
                </Icon>
                Approve changes
              </Button>
            </div>
            {blockedBy && <p className="text-right text-sm text-muted">{blockedBy}</p>}
          </div>
        )}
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
          onClick={() => openTerminal.mutate()}
          disabled={openTerminal.isPending}
          className="ml-auto px-4! py-1.5! text-sm"
        >
          <Icon className="size-4">
            <path d={terminalPath} />
          </Icon>
          Open in Terminal
        </Button>
      </div>

      {review?.notice && (
        <p className="rounded-xl border border-line px-4 py-3 text-muted">{review.notice}</p>
      )}

      {isPending ? (
        <Loading className="py-10" />
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-400">
          Could not load the changes: {error.message}
        </p>
      ) : (
        file && (
          <div className="@container min-w-0">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-4 @4xl:grid-cols-[20rem_minmax(0,1fr)]">
              {/* Beside the diff, the list stays in view while a long file scrolls. */}
              <div className="flex min-w-0 flex-col @4xl:sticky @4xl:top-28 @4xl:max-h-[calc(100dvh-8rem)]">
                <FileTree files={files} selected={file.path} onSelect={setSelected} />
              </div>
              <DiffView
                key={file.path}
                projectId={project.id}
                flowId={flow.id}
                file={file}
                readOnly={approved}
                saving={markReviewed.isPending}
                onReviewed={(reviewed) => {
                  // It stays on this file, also if it was the one shown by default.
                  setSelected(file.path)
                  markReviewed.mutate({ path: file.path, version: file.version, reviewed })
                }}
              />
            </div>
          </div>
        )
      )}

      <ConfirmDialog
        open={approving}
        tone="primary"
        title="Approve the changes?"
        description={`${files.length === 1 ? '1 file was' : `${files.length} files were`} changed by this flow. Approving marks the flow as completed.`}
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
