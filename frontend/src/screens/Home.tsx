import { useState } from 'react'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Icon, { folderPath, plusPath, searchShapes } from '../components/Icon'
import PageShell from '../components/PageShell'
import SearchInput from '../components/SearchInput'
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

  // The list is small and local: it is filtered on every key, with no wait.
  const query = search.trim().toLowerCase()
  const visible = projects.filter((project) =>
    `${project.name} ${project.description}`.toLowerCase().includes(query),
  )

  // What waits for the user across all projects, said once under the title.
  const waiting = pending.reduce(
    (sum, item) => sum + item.attention + item.plans + item.changes + item.stopped,
    0,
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

  const newProject = (
    <Button onClick={() => setDialog({ project: null })}>
      <Icon>
        <path d={plusPath} />
      </Icon>
      New Project
    </Button>
  )

  return (
    <PageShell
      title="Projects"
      subtitle={
        projects.length === 0 ? (
          'Folders of code you plan and run work on.'
        ) : (
          <>
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
            {waiting > 0 && (
              <span className="text-amber-200">
                {' '}
                · {waiting} {waiting === 1 ? 'thing waits' : 'things wait'} for you
              </span>
            )}
          </>
        )
      }
      control={
        projects.length > 0 && (
          <SearchInput value={search} onChange={setSearch} placeholder="Search projects" shortcut />
        )
      }
      actions={projects.length > 0 && newProject}
    >
      {projects.length === 0 ? (
        <EmptyState icon={<path d={folderPath} />} title="No projects yet" action={newProject}>
          A project is a folder of code that you work on. Add one to plan and run flows on it.
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={searchShapes}
          title={`No project matches “${search.trim()}”`}
          action={
            <Button variant="secondary" onClick={() => setSearch('')}>
              Clear search
            </Button>
          }
        >
          Try another name or a word of its description.
        </EmptyState>
      ) : (
        <ul className="stagger flex flex-col gap-2">
          {visible.map((project, index) => (
            <ProjectCard
              key={project.id}
              index={index}
              project={project}
              pending={pending.find((item) => item.projectId === project.id)}
              onEdit={() => setDialog({ project })}
              onDelete={() => setDeleting(project)}
            />
          ))}
        </ul>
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
        confirmLabel="Delete Project"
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
