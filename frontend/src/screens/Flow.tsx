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
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useFlow, type Flow } from '../services/flows'
import { progressOf, waveCode } from './flow/progress'
import WaveSection from './flow/WaveSection'
import FlowDialog from './project/FlowDialog'

function FlowView({ project, flow }: { project: SavedProject; flow: Flow }) {
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()
  const [waves, setWaves] = useState(flow.waves)
  // The wave that is in progress starts open.
  const [openIds, setOpenIds] = useState(() => {
    const current = waves.find((wave) => progressOf(wave.tasks).status === 'in-progress')
    return new Set(current ? [current.id] : [])
  })

  const percent = progressOf(waves.flatMap((wave) => wave.tasks)).percent
  const name = flow.name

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
          <ProjectActions projectId={project.id} />
        </div>
      }
    >
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-96 flex-wrap items-start gap-x-5 gap-y-3">
          <IconTile>{nodesShapes}</IconTile>
          <div className="min-w-0 flex-1 basis-48">
            <h1 className="text-3xl font-bold tracking-tight wrap-break-word">{name}</h1>
            {flow.description.trim() && <Markdown className="mt-2">{flow.description}</Markdown>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          {waves.length > 0 && <ProgressBar value={percent} className="w-full sm:w-80" />}
          <Button variant="secondary" onClick={() => setEditing(true)} className="px-5 py-2.5">
            <Icon className="size-4">
              <path d={pencilPath} />
            </Icon>
            Edit
          </Button>
        </div>
      </header>

      {waves.length === 0 ? (
        <p className="py-10 text-center text-muted">No waves in this flow yet.</p>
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
