import { useId, useState } from 'react'
import Button from '../../components/Button'
import ConfirmDialog from '../../components/ConfirmDialog'
import Icon, { databaseShapes, documentShapes, plusPath } from '../../components/Icon'
import InfoTip from '../../components/InfoTip'
import Loading from '../../components/Loading'
import { useContextItems, useDeleteContextItem, type ContextItem } from '../../services/context'
import { useToastStore } from '../../stores/toast'
import ContextDialog from './ContextDialog'
import { summary } from './summary'
import EmptyState from '../../components/EmptyState'

// What every flow of the project needs to know: information, references, decisions, guidelines.
// Each item is a markdown file in the context folder of the project.
export default function ContextBase({ projectId }: { projectId: string }) {
  const { data: items = [], isPending, error } = useContextItems(projectId)
  // The window to create or edit an item: closed (null), or open with the item to edit
  // (item: null to create a new one).
  const [dialog, setDialog] = useState<{ item: ContextItem | null } | null>(null)
  const [deleting, setDeleting] = useState<ContextItem | null>(null)
  const remove = useDeleteContextItem(projectId)
  const showToast = useToastStore((state) => state.show)
  const tipId = useId()

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => {
        showToast({ title: 'Item deleted', description: `${deleting.name} was removed.` })
        setDeleting(null)
        // The form of the item that is gone has nothing left to show.
        if (dialog?.item?.id === deleting.id) setDialog(null)
      },
    })
  }

  return (
    <section
      aria-labelledby={`${tipId}-title`}
      className="flex flex-col gap-4 rounded-xl border border-brand/60 bg-surface/40 p-4"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <Icon className="size-7">{databaseShapes}</Icon>
          <h2 id={`${tipId}-title`} className="text-lg font-semibold">
            Context Base
          </h2>
          <InfoTip
            id={tipId}
            text="Markdown files saved in the context folder of the project. The AI provider can read them."
          />
        </div>
        <p className="min-w-0 flex-1 basis-60 border-l border-line pl-4">
          Information, references, decisions and guidelines used by all the flows of this project.
        </p>
        <Button
          variant="secondary"
          onClick={() => setDialog({ item: null })}
          className="border-brand px-4 py-1.5 text-brand"
        >
          <Icon className="size-4">
            <path d={plusPath} />
          </Icon>
          New Item
        </Button>
      </div>

      {isPending ? (
        <Loading className="py-4" classSpinner="size-6" />
      ) : error ? (
        <p role="alert" className="text-red-400">
          Could not load the context base: {error.message}
        </p>
      ) : items.length === 0 ? (
        <EmptyState
          compact
          icon={documentShapes}
          title="No context yet"
          action={
            <Button
              variant="secondary"
              onClick={() => setDialog({ item: null })}
              className="px-4 py-1.5 text-sm"
            >
              Add the first item
            </Button>
          }
        >
          Notes that every flow should know, such as decisions, references and guidelines.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center rounded-lg border border-line bg-canvas/60 focus-within:border-brand hover:border-brand/60"
            >
              <button
                type="button"
                onClick={() => setDialog({ item })}
                aria-label={`Edit ${item.name}`}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-3 text-left focus-visible:outline-2 focus-visible:outline-brand"
              >
                <Icon className="size-7 text-brand">{documentShapes}</Icon>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.name}</span>
                  <span className="block truncate text-sm text-muted">{summary(item.content)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <ContextDialog
        open={dialog !== null}
        projectId={projectId}
        item={dialog?.item ?? null}
        onDelete={(item) => {
          remove.reset()
          setDeleting(item)
        }}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete item?"
        description={`${deleting?.name ?? 'This item'} and its file will be deleted from the context base. This cannot be undone.`}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        pending={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  )
}
