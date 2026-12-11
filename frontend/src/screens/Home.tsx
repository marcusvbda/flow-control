import { useState } from 'react'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon, { folderPath, plusPath, searchShapes } from '../components/Icon'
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
import EmptyState from '../components/EmptyState'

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
        <EmptyState
          icon={<path d={folderPath} />}
          title="No projects yet"
          action={
            <Button onClick={() => setDialog({ project: null })} className="px-5 py-2.5">
              <Icon className="size-4">
                <path d={plusPath} />
              </Icon>
              Add your first project
            </Button>
          }
        >
          A project is a folder of code that you work on. Add one to plan and run flows on it.
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={searchShapes}
          title={`No project matches "${search.trim()}"`}
          action={
            <Button variant="secondary" onClick={() => setSearch('')} className="px-5 py-2.5">
              Clear search
            </Button>
          }
        >
          Try another name or a word of its description.
        </EmptyState>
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
