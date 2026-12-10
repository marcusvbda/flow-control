import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'
import { useSaveFlow, type Flow } from '../../services/flows'
import { useToastStore } from '../../stores/toast'

function FlowForm({
  projectId,
  flow,
  onSaved,
  onClose,
}: {
  projectId: string
  flow: Flow | null
  onSaved?: (flow: Flow) => void
  onClose: () => void
}) {
  const [name, setName] = useState(flow?.name ?? '')
  const [description, setDescription] = useState(flow?.description ?? '')
  const [error, setError] = useState<string | null>(null)
  const save = useSaveFlow(projectId)
  const showToast = useToastStore((state) => state.show)
  const nameId = useId()
  const errorId = useId()

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name for the flow.')
    if (!description.trim()) return setError('Enter a description for the flow.')
    save.mutate(
      { id: flow?.id, fields: { name: name.trim(), description: description.trim() } },
      {
        onSuccess: (saved) => {
          onSaved?.(saved)
          showToast({
            title: flow ? 'Flow updated' : 'Flow created',
            description: flow ? `${name.trim()} was saved.` : `${name.trim()} is ready.`,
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
          Flow name
        </label>
        <div className="flex min-h-11 items-center rounded-lg border border-muted/50 bg-canvas px-3 focus-within:border-brand">
          <input
            id={nameId}
            type="text"
            value={name}
            maxLength={80}
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
            placeholder="Core Application"
            className="w-full bg-transparent py-2 outline-none placeholder:text-muted/70"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Description</span>
        <MarkdownEditor
          label="Description"
          value={description}
          onChange={(value) => {
            setDescription(value)
            setError(null)
          }}
          placeholder={'What is this flow for?\n\nYou can use **markdown**: lists, links, code...'}
        />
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
          {save.isPending ? 'Saving...' : flow ? 'Save' : 'Create Flow'}
        </Button>
      </div>
    </form>
  )
}

// Window to create a flow, or to change one. It is open while "open" is set, and "flow" is the
// one being changed (null to create a new one).
export default function FlowDialog({
  open,
  projectId,
  flow,
  onSaved,
  onClose,
}: {
  open: boolean
  projectId: string
  flow: Flow | null
  // Called with the flow that was saved (its id changes when its name does).
  onSaved?: (flow: Flow) => void
  onClose: () => void
}) {
  return (
    <Modal open={open} wide title={flow ? 'Edit flow' : 'New flow'} onClose={onClose}>
      <FlowForm
        key={flow?.id ?? 'new'}
        projectId={projectId}
        flow={flow}
        onSaved={onSaved}
        onClose={onClose}
      />
    </Modal>
  )
}
