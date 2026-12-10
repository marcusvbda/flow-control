import { useState } from 'react'
import { useParams } from 'react-router'
import { MotionList } from '../components/motion'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading from '../components/Loading'
import ProjectActions from '../components/ProjectActions'
import Breadcrumb from '../components/Breadcrumb'
import Button from '../components/Button'
import Icon, { folderPath, plusPath } from '../components/Icon'
import IconTile from '../components/IconTile'
import ProjectInfo from '../components/ProjectInfo'
import SearchInput from '../components/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useDeleteFlow, useFlows, type Flow } from '../services/flows'
import { useToastStore } from '../stores/toast'
import ContextBase from './project/ContextBase'
import FlowCard from './project/FlowCard'
import FlowDialog from './project/FlowDialog'

function ProjectView({ project, workspaceDir }: { project: SavedProject; workspaceDir: string }) {
  const [search, setSearch] = useState('')
  // The window to create or edit a flow: closed (null), or open with the flow to edit
  // (flow: null to create a new one).
  const [dialog, setDialog] = useState<{ flow: Flow | null } | null>(null)
  const [deleting, setDeleting] = useState<Flow | null>(null)
  const { data, isPending, error } = useFlows(project.id)
  const remove = useDeleteFlow(project.id)
  const showToast = useToastStore((state) => state.show)

  const query = useDebouncedValue(search).trim().toLowerCase()
  const flows = (data ?? []).filter((flow) =>
    `${flow.name} ${flow.description}`.toLowerCase().includes(query),
  )

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => {
        showToast({ title: 'Flow deleted', description: `${deleting.name} was removed.` })
        setDeleting(null)
      },
    })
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
      </header>

      <ContextBase projectId={project.id} />

      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search flows..."
          className="min-w-0 flex-1 basis-56 sm:max-w-sm"
        />
        <Button className="ml-auto px-5" onClick={() => setDialog({ flow: null })}>
          <Icon>
            <path d={plusPath} />
          </Icon>
          New Flow
        </Button>
      </div>

      {isPending ? (
        <Loading className="py-10" />
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-400">
          Could not load the flows: {error.message}
        </p>
      ) : flows.length === 0 ? (
        <p className="py-10 text-center text-muted">No flows found.</p>
      ) : (
        <MotionList className="flex flex-col gap-4">
          {flows.map((flow) => (
            <FlowCard
              key={flow.id}
              projectId={project.id}
              flow={flow}
              onEdit={() => setDialog({ flow })}
              onDelete={() => {
                remove.reset()
                setDeleting(flow)
              }}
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
      <ConfirmDialog
        open={deleting !== null}
        title="Delete flow?"
        description={`${deleting?.name ?? 'This flow'} and its folder will be deleted from the workspace. This cannot be undone.`}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        pending={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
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
