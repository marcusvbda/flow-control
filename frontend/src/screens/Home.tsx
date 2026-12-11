import { useState } from 'react'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon, { folderPath, plusPath } from '../components/Icon'
import { MotionList } from '../components/motion'
import PageShell from '../components/PageShell'
import PageHeader from '../components/PageHeader'
import ProvidersBar from '../components/ProvidersBar'
import SearchInput from '../components/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useBootstrap, type SavedProject } from '../services/bootstrap'
import { useDeleteProject, usePending } from '../services/projects'
import { useToastStore } from '../stores/toast'
import ProjectCard from './home/ProjectCard'
import ProjectDialog from './home/ProjectDialog'

export default function Home() {
  const { data } = useBootstrap()
  const projects = data?.projects ?? []
  const { data: pending = [] } = usePending()
  const [search, setSearch] = useState('')
  // The window to create or edit a project: closed (null), or open with the project to edit
  // (project: null to create a new one).
  const [dialog, setDialog] = useState<{ project: SavedProject | null } | null>(null)
  const [deleting, setDeleting] = useState<SavedProject | null>(null)
  const remove = useDeleteProject()
  const showToast = useToastStore((state) => state.show)

  const query = useDebouncedValue(search).trim().toLowerCase()
  const visible = projects.filter((project) =>
    `${project.name} ${project.description}`.toLowerCase().includes(query),
  )

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => {
        showToast({ title: 'Project deleted', description: `${deleting.name} was removed.` })
        setDeleting(null)
      },
    })
  }

  return (
    <PageShell
      header={
        <PageHeader
          icon={<path d={folderPath} />}
          title="Projects"
          subtitle="Manage your projects, flows and execution."
        >
          <ProvidersBar />
        </PageHeader>
      }
    >
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search projects..."
          className="min-w-0 flex-1 basis-56 sm:max-w-sm"
        />
        <Button onClick={() => setDialog({ project: null })} className="ml-auto px-5">
          <Icon>
            <path d={plusPath} />
          </Icon>
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-muted/40 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Icon className="size-6">
              <path d={folderPath} />
            </Icon>
          </span>
          <div>
            <p className="font-semibold">No projects yet</p>
            <p className="mt-1 text-sm text-muted">
              Create your first project to start organizing flows.
            </p>
          </div>
        </div>
      ) : visible.length === 0 ? (
        <p className="py-10 text-center text-muted">No projects found.</p>
      ) : (
        <MotionList className="flex flex-col gap-4">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              workspaceDir={data?.workspaceDir ?? ''}
              pending={pending.find((item) => item.projectId === project.id)}
              onEdit={() => setDialog({ project })}
              onDelete={() => setDeleting(project)}
            />
          ))}
        </MotionList>
      )}

      <ProjectDialog
        open={dialog !== null}
        project={dialog?.project ?? null}
        onClose={() => setDialog(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? 'project'}?`}
        description="The project is removed from VibeFlow. Your project folder and its flows stay on your disk."
        confirmLabel="Yes, delete"
        pendingLabel="Deleting..."
        pending={remove.isPending}
        error={remove.isError ? remove.error.message : undefined}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleting(null)
          remove.reset()
        }}
      />
    </PageShell>
  )
}
