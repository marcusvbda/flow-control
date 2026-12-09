import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath } from '../../components/Icon'
import Modal from '../../components/Modal'
import type { SavedProject } from '../../services/bootstrap'
import { useDirectoryPicker } from '../../services/directoryPicker'
import { useSaveProject } from '../../services/projects'
import { useToastStore } from '../../stores/toast'

const fieldClass =
  'flex min-h-11 items-center gap-3 rounded-lg border border-muted/50 bg-canvas px-3 focus-within:border-brand'

function ProjectForm({ project, onClose }: { project: SavedProject | null; onClose: () => void }) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [path, setPath] = useState(project?.path ?? '')
  const [error, setError] = useState<string | null>(null)
  const save = useSaveProject()
  const picker = useDirectoryPicker(path, (picked) => {
    setPath(picked)
    setError(null)
  })
  const showToast = useToastStore((state) => state.show)
  const nameId = useId()
  const descriptionId = useId()
  const pathId = useId()
  const errorId = useId()

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name for the project.')
    if (!path) return setError('Choose the folder of the project.')
    save.mutate(
      { id: project?.id, fields: { name: name.trim(), description: description.trim(), path } },
      {
        onSuccess: () => {
          showToast({
            title: project ? 'Project updated' : 'Project created',
            description: project ? `${name.trim()} was saved.` : `${name.trim()} is ready.`,
          })
          onClose()
        },
        onError: (failure) => setError(failure.message),
      },
    )
  }

  return (
    <form onSubmit={submit} aria-describedby={errorId} className="mt-5 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={nameId} className="text-sm font-medium">
          Project name
        </label>
        <div className={fieldClass}>
          <input
            id={nameId}
            type="text"
            value={name}
            maxLength={60}
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
            placeholder="FlowControl"
            className="w-full bg-transparent py-2 outline-none placeholder:text-muted/70"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={descriptionId} className="text-sm font-medium">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <div className={fieldClass}>
          <input
            id={descriptionId}
            type="text"
            value={description}
            maxLength={200}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Core application, flows and automation tools."
            className="w-full bg-transparent py-2 outline-none placeholder:text-muted/70"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={pathId} className="text-sm font-medium">
          Project folder
        </label>
        <div className="flex gap-3">
          <div className={`${fieldClass} min-w-0 flex-1`}>
            <Icon className="size-5 shrink-0 text-white/90">
              <path d={folderPath} />
            </Icon>
            <input
              id={pathId}
              type="text"
              value={path}
              readOnly
              spellCheck={false}
              placeholder="Choose a folder..."
              title={path}
              className="w-full cursor-default truncate bg-transparent py-2 outline-none placeholder:text-muted/70"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => picker.mutate()}
            disabled={picker.isPending}
            className="shrink-0 px-4 py-0"
          >
            {picker.isPending ? 'Choosing...' : path ? 'Change...' : 'Choose...'}
          </Button>
        </div>
        <p className="text-sm text-muted">
          Where the AI provider opens and works. It can be any folder. Your flows are saved in the
          workspace, not here.
        </p>
        {picker.isError && (
          <p role="alert" className="text-sm text-red-400">
            Could not open the folder picker on this system.
          </p>
        )}
      </div>

      <p id={errorId} role="alert" className="min-h-5 text-sm text-red-400">
        {error}
      </p>

      <div className="flex justify-end gap-3">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={save.isPending}
          className="px-5 py-2.5"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} className="px-5 py-2.5">
          <Icon>
            <path d="m5 12 5 5 9-10" />
          </Icon>
          {save.isPending ? 'Saving...' : project ? 'Save' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}

// Window to create a project, or to change one. It is open while "open" is set, and "project"
// is the one being changed (null to create a new one).
export default function ProjectDialog({
  open,
  project,
  onClose,
}: {
  open: boolean
  project: SavedProject | null
  onClose: () => void
}) {
  return (
    <Modal open={open} title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <ProjectForm key={project?.id ?? 'new'} project={project} onClose={onClose} />
    </Modal>
  )
}
