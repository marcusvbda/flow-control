import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { MotionList } from '../components/motion'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import ProjectActions from '../components/ProjectActions'
import Breadcrumb from '../components/Breadcrumb'
import { folderPath, nodesShapes } from '../components/Icon'
import IconTile from '../components/IconTile'
import Button from '../components/Button'
import Icon, { pencilPath } from '../components/Icon'
import Loading from '../components/Loading'
import Markdown from '../components/Markdown'
import ProgressBar from '../components/ProgressBar'
import { actions } from '../services/actions'
import { aliasCheckOptions } from '../services/aliasCheck'
import { useRunOptions, useSaveRunChoice, type RunChoice } from '../services/runOptions'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useFlow, type Flow } from '../services/flows'
import { progressOf, waveCode } from './flow/progress'
import EmptyWaves from './flow/EmptyWaves'
import NoProvider from './flow/NoProvider'
import RunSettings from './flow/RunSettings'
import WaveSection from './flow/WaveSection'
import FlowDialog from './project/FlowDialog'

function FlowView({ project, flow }: { project: SavedProject; flow: Flow }) {
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()
  const { data: settings } = useBootstrap()
  const providers = settings?.providers ?? []
  // Only the providers whose command works (the green dot) can run a flow.
  const checks = useQueries({
    queries: providers.map((provider) => aliasCheckOptions(provider.alias)),
  })
  const working = providers.filter((_, index) => checks[index].data === true)
  const checking = checks.some((check) => check.isFetching) && working.length === 0

  // The last choice is kept in the settings. It gives way to a provider that stopped working.
  const [picked, setPicked] = useState<RunChoice | null>(null)
  const saveRunChoice = useSaveRunChoice()
  const wanted = picked ?? settings?.lastRun
  const providerId = working.some((item) => item.id === wanted?.providerId)
    ? (wanted?.providerId ?? '')
    : (working[0]?.id ?? '')
  const { data: options, isPending: loadingOptions } = useRunOptions(providerId)
  // A model or effort that the installed version does not offer anymore goes back to the default.
  const sameProvider = wanted?.providerId === providerId
  const keep = (value: string | undefined, list: { value: string }[] | undefined) =>
    sameProvider && value && (!list || list.some((item) => item.value === value)) ? value : ''
  const run: RunChoice = {
    providerId,
    model: keep(wanted?.model, options?.models),
    effort: keep(wanted?.effort, options?.efforts),
  }

  function chooseRun(choice: RunChoice) {
    setPicked(choice)
    saveRunChoice.mutate(choice)
  }

  const [waves, setWaves] = useState(flow.waves)
  // The wave that is in progress starts open.
  const [openIds, setOpenIds] = useState(() => {
    const current = waves.find((wave) => progressOf(wave.tasks).status === 'in-progress')
    return new Set(current ? [current.id] : [])
  })

  const percent = progressOf(waves.flatMap((wave) => wave.tasks)).percent
  const name = flow.name

  // For now planning only copies its prompt to the clipboard.
  function planFlow() {
    void actions.plan(project.id, flow.id)
  }

  function toggleOpen(id: string) {
    const next = new Set(openIds)
    if (!next.delete(id)) next.add(id)
    setOpenIds(next)
  }

  // Checking a task sends it to Done; unchecking it sends it back to To Do.
  function toggleTask(taskId: string, done: boolean) {
    setWaves(
      waves.map((wave) => ({
        ...wave,
        tasks: wave.tasks.map((task) =>
          task.id === taskId ? { ...task, status: done ? 'done' : 'todo' } : task,
        ),
      })),
    )
  }

  return (
    <PageShell
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/', icon: <path d={folderPath} /> },
              { label: project.name, to: `/projects/${project.id}` },
              { label: name },
            ]}
          />
          <ProjectActions projectId={project.id}>
            <Button variant="secondary" onClick={() => setEditing(true)} className="px-5 py-2.5">
              <Icon className="size-4">
                <path d={pencilPath} />
              </Icon>
              Edit
            </Button>
          </ProjectActions>
        </div>
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-96 flex-wrap items-center gap-x-5 gap-y-3">
          <IconTile>{nodesShapes}</IconTile>
          <div className="min-w-0 flex-1 basis-48 border-line sm:border-l sm:pl-5">
            <h1 className="text-3xl font-bold tracking-tight wrap-break-word">{name}</h1>
            {flow.description.trim() && <Markdown className="mt-1">{flow.description}</Markdown>}
          </div>
        </div>
        {checking ? (
          <Loading className="h-14 w-72 max-w-full" />
        ) : working.length === 0 ? (
          <NoProvider hasProviders={providers.length > 0} />
        ) : (
          <RunSettings
            providers={working}
            choice={run}
            options={options}
            loading={loadingOptions}
            onChange={chooseRun}
          />
        )}
      </header>

      {waves.length > 0 && <ProgressBar value={percent} className="w-full" />}

      {waves.length === 0 ? (
        <EmptyWaves onPlan={planFlow} />
      ) : (
        <MotionList className="flex flex-col gap-4">
          {waves.map((wave, index) => (
            <WaveSection
              key={wave.id}
              wave={wave}
              code={waveCode(index)}
              open={openIds.has(wave.id)}
              onToggleOpen={() => toggleOpen(wave.id)}
              onToggleTask={toggleTask}
            />
          ))}
        </MotionList>
      )}

      <FlowDialog
        open={editing}
        projectId={project.id}
        flow={flow}
        onSaved={(saved) => {
          if (saved.id !== flow.id) {
            navigate(`/projects/${project.id}/flows/${encodeURIComponent(saved.id)}`, {
              replace: true,
            })
          }
        }}
        onClose={() => setEditing(false)}
      />
    </PageShell>
  )
}

export default function Flow() {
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
  return <FlowView key={flow.id} project={project} flow={flow} />
}
