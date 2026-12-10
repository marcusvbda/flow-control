import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon, { trashPath } from '../../components/Icon'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'
import { useSaveContextItem, type ContextItem } from '../../services/context'
import { useToastStore } from '../../stores/toast'

function ItemForm({
  projectId,
  item,
  onSaved,
  onCancel,
  onDelete,
}: {
  projectId: string
  item: ContextItem | null
  onSaved: () => void
  onCancel: () => void
  // Only when changing an item: a new one has nothing to delete.
  onDelete?: () => void
}) {
  const [name, setName] = useState(item?.name ?? '')
  const [content, setContent] = useState(item?.content ?? '')
  const [error, setError] = useState<string | null>(null)
  const save = useSaveContextItem(projectId)
  const showToast = useToastStore((state) => state.show)
  const nameId = useId()
  const errorId = useId()

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name for the item.')
    if (!content.trim()) return setError('Enter the content of the item.')
    save.mutate(
      { id: item?.id, fields: { name: name.trim(), content: content.trim() } },
      {
        onSuccess: () => {
          showToast({
            title: item ? 'Item updated' : 'Item created',
            description: `${name.trim()} was saved.`,
          })
          onSaved()
        },
        onError: (failure) => setError(failure.message),
      },
    )
  }

  return (
    <form onSubmit={submit} aria-describedby={errorId} className="mt-5 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={nameId} className="text-sm font-medium">
          Name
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
            placeholder="Technical docs"
            className="w-full bg-transparent py-2 outline-none placeholder:text-muted/70"
          />
        </div>
        <p className="text-sm text-muted">It is also the name of the file in the context folder.</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Content</span>
        <MarkdownEditor
          label="Content"
          value={content}
          onChange={(value) => {
            setContent(value)
            setError(null)
          }}
          placeholder={
            'What should every flow know?\n\nYou can use **markdown**: lists, links, code...'
          }
        />
      </div>

      <p id={errorId} role="alert" className="min-h-5 text-sm text-red-400">
        {error}
      </p>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onDelete && (
          <Button
            variant="dangerOutline"
            onClick={onDelete}
            disabled={save.isPending}
            className="mr-auto px-5 py-2.5"
          >
            <Icon>
              <path d={trashPath} />
            </Icon>
            Delete
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={save.isPending}
          className="px-5 py-2.5"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} className="px-5 py-2.5">
          <Icon>
            <path d="m5 12 5 5 9-10" />
          </Icon>
          {save.isPending ? 'Saving...' : item ? 'Save' : 'Create Item'}
        </Button>
      </div>
    </form>
  )
}

// Window to create an item of the context base, or to change one. It is open while "open" is
// set, and "item" is the one being changed (null to create a new one). Saving closes it.
export default function ContextDialog({
  open,
  projectId,
  item,
  onDelete,
  onClose,
}: {
  open: boolean
  projectId: string
  item: ContextItem | null
  onDelete: (item: ContextItem) => void
  onClose: () => void
}) {
  return (
    <Modal open={open} wide title={item ? 'Edit item' : 'New item'} onClose={onClose}>
      <ItemForm
        // "key": another item starts with its own fields.
        key={item?.id ?? 'new'}
        projectId={projectId}
        item={item}
        onSaved={onClose}
        onCancel={onClose}
        onDelete={item ? () => onDelete(item) : undefined}
      />
    </Modal>
  )
}
