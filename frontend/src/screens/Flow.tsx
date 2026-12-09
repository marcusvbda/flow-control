import { useState } from 'react'
import { useParams } from 'react-router'
import { MotionList } from '../components/motion'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import ProjectActions from '../components/ProjectActions'
import Breadcrumb from '../components/Breadcrumb'
import { folderPath, nodesShapes } from '../components/Icon'
import IconTile from '../components/IconTile'
import ProgressBar from '../components/ProgressBar'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { flowsByProject, type FlowData } from './project/mock'
import { progressOf, wavesByFlow } from './flow/mock'
import WaveSection from './flow/WaveSection'

function FlowView({ project, flow }: { project: SavedProject; flow: FlowData }) {
  const [waves, setWaves] = useState(wavesByFlow[flow.id] ?? [])
  // The wave that is in progress starts open.
  const [openIds, setOpenIds] = useState(() => {
    const current = waves.find((wave) => progressOf(wave.tasks).status === 'in-progress')
    return new Set(current ? [current.id] : [])
  })

  const percent = progressOf(waves.flatMap((wave) => wave.tasks)).percent
  const name = `${flow.code} · ${flow.title}`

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
          <ProjectActions />
        </div>
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex items-center gap-5">
          <IconTile>{nodesShapes}</IconTile>
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
            <p className="mt-1">{flow.description}</p>
          </div>
        </div>
        <ProgressBar value={percent} className="w-80" />
      </header>

      {waves.length === 0 ? (
        <p className="py-10 text-center text-muted">No waves in this flow yet.</p>
      ) : (
        <MotionList className="flex flex-col gap-4">
          {waves.map((wave) => (
            <WaveSection
              key={wave.id}
              wave={wave}
              open={openIds.has(wave.id)}
              onToggleOpen={() => toggleOpen(wave.id)}
              onToggleTask={toggleTask}
            />
          ))}
        </MotionList>
      )}
    </PageShell>
  )
}

export default function Flow() {
  const { projectId, flowId } = useParams()
  const { data } = useBootstrap()
  const project = data?.projects?.find((item) => item.id === projectId)
  const flow = flowsByProject[projectId ?? '']?.find((item) => item.id === flowId)

  if (!project || !flow) {
    return <NotFound message="Flow not found" />
  }

  // "key": opening another flow starts with its own state.
  return <FlowView key={flow.id} project={project} flow={flow} />
}
