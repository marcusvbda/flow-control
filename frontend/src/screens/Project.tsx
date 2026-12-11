import { useState } from 'react'
import { useParams } from 'react-router'
import { MotionList } from '../components/motion'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import Loading from '../components/Loading'
import ProjectActions from '../components/ProjectActions'
import Breadcrumb from '../components/Breadcrumb'
import Button from '../components/Button'
import Icon, {
  checkCirclePath,
  folderPath,
  nodesShapes,
  plusPath,
  searchShapes,
} from '../components/Icon'
import IconTile from '../components/IconTile'
import ProjectInfo from '../components/ProjectInfo'
import SearchInput from '../components/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useFlows, type Flow } from '../services/flows'
import ContextBase from './project/ContextBase'
import DeleteFlowDialog from './project/DeleteFlowDialog'
import FlowCard from './project/FlowCard'
import FlowDialog from './project/FlowDialog'
import RunAction from './project/RunAction'
import EmptyState from '../components/EmptyState'

// The two tabs of the list of flows, and what each one says when it has none.
const tabs = [
  { id: 'open', label: 'Open' },
  { id: 'completed', label: 'Completed' },
] as const

function ProjectView({ project, workspaceDir }: { project: SavedProject; workspaceDir: string }) {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('open')
  // The window to create or edit a flow: closed (null), or open with the flow to edit
  // (flow: null to create a new one).
  const [dialog, setDialog] = useState<{ flow: Flow | null } | null>(null)
  const [deleting, setDeleting] = useState<Flow | null>(null)
  const { data, isPending, error } = useFlows(project.id)

  const query = useDebouncedValue(search).trim().toLowerCase()
  const found = (data ?? []).filter((flow) =>
    `${flow.name} ${flow.description}`.toLowerCase().includes(query),
  )
  // A flow is completed when the user approved what it changed, with all its tasks done. The
  // search applies to both tabs.
  const byTab = {
    open: found.filter((flow) => !flow.approved),
    completed: found.filter((flow) => flow.approved),
  }
  const flows = byTab[tab]

  function newFlow() {
    // A new flow is an open one: it is seen there when it is saved.
    setTab('open')
    setDialog({ flow: null })
  }

  return (
    <PageShell
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/', icon: <path d={folderPath} /> },
              { label: project.name },
            ]}
          />
          <ProjectActions projectId={project.id} />
        </div>
      }
    >
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 max-w-full flex-wrap items-start gap-x-5 gap-y-3">
          <IconTile>
            <path d={folderPath} />
          </IconTile>
          <ProjectInfo
            project={project}
            workspaceDir={workspaceDir}
            heading="h1"
            titleClassName="text-3xl font-bold tracking-tight"
          />
        </div>
        <RunAction project={project} />
      </header>

      <ContextBase projectId={project.id} />

      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search flows..."
          className="min-w-0 flex-1 basis-56 sm:max-w-sm"
        />
        <Button className="ml-auto px-5" onClick={newFlow}>
          <Icon>
            <path d={plusPath} />
          </Icon>
          New Flow
        </Button>
      </div>

      <div role="group" aria-label="Flows shown" className="flex flex-wrap border-b border-line">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${tab === item.id ? 'border-brand text-white' : 'border-transparent text-muted hover:text-white'}`}
          >
            {item.label}
            {data && (
              <span className="rounded-full bg-line px-2.5 text-sm tabular-nums">
                {byTab[item.id].length}
              </span>
            )}
          </button>
        ))}
      </div>

      {isPending ? (
        <Loading className="py-10" />
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-400">
          Could not load the flows: {error.message}
        </p>
      ) : flows.length === 0 ? (
        query ? (
          <EmptyState
            icon={searchShapes}
            title={`No ${tab} flow matches "${search.trim()}"`}
            action={
              <Button variant="secondary" onClick={() => setSearch('')} className="px-5 py-2.5">
                Clear search
              </Button>
            }
          >
            Try another name, or look in the other tab.
          </EmptyState>
        ) : tab === 'completed' ? (
          <EmptyState icon={<path d={checkCirclePath} />} title="No completed flows yet">
            A flow is completed when all its tasks are done and you approve the changes.
          </EmptyState>
        ) : (
          <EmptyState
            icon={nodesShapes}
            title={data?.length ? 'No open flows' : 'No flows yet'}
            action={
              <Button onClick={newFlow} className="px-5 py-2.5">
                <Icon className="size-4">
                  <path d={plusPath} />
                </Icon>
                {data?.length ? 'New Flow' : 'Create your first flow'}
              </Button>
            }
          >
            {data?.length
              ? 'Every flow of this project is completed. Start the next one.'
              : 'A flow is one thing you want built: describe it, plan it and run its tasks.'}
          </EmptyState>
        )
      ) : (
        // "key": each tab is a list of its own, which appears again when it is chosen.
        <MotionList key={tab} className="flex flex-col gap-4">
          {flows.map((flow) => (
            <FlowCard
              key={flow.id}
              projectId={project.id}
              flow={flow}
              onEdit={() => setDialog({ flow })}
              onDelete={() => setDeleting(flow)}
            />
          ))}
        </MotionList>
      )}

      <FlowDialog
        open={dialog !== null}
        projectId={project.id}
        flow={dialog?.flow ?? null}
        onClose={() => setDialog(null)}
      />
      <DeleteFlowDialog projectId={project.id} flow={deleting} onClose={() => setDeleting(null)} />
    </PageShell>
  )
}

export default function Project() {
  const { projectId } = useParams()
  const { data } = useBootstrap()
  const project = data?.projects?.find((item) => item.id === projectId)

  if (!project) {
    return <NotFound message="Project not found" />
  }

  // "key": opening another project starts with its own search and windows.
  return <ProjectView key={project.id} project={project} workspaceDir={data?.workspaceDir ?? ''} />
}
