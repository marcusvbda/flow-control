import { useState } from 'react'
import ActionMenu from '../components/ActionMenu'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon, { boltPath, pencilPath, plusPath, trashPath } from '../components/Icon'
import IconTile from '../components/IconTile'
import Loading from '../components/Loading'
import { MotionItem, MotionList } from '../components/motion'
import PageHeader from '../components/PageHeader'
import PageShell from '../components/PageShell'
import SearchInput from '../components/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDeleteAction, useSavedActions, type SavedAction } from '../services/savedActions'
import { timeAgo } from '../services/time'
import { useToastStore } from '../stores/toast'
import ActionDialog from './actions/ActionDialog'
import { summary } from './project/summary'

export default function Actions() {
  const { data: items = [], isPending, error } = useSavedActions()
  // The window to create or edit an action: closed (null), or open with the one to edit
  // (action: null to create a new one).
  const [dialog, setDialog] = useState<{ action: SavedAction | null } | null>(null)
  const [deleting, setDeleting] = useState<SavedAction | null>(null)
  const remove = useDeleteAction()
  const showToast = useToastStore((state) => state.show)
  const [search, setSearch] = useState('')
  const query = useDebouncedValue(search).trim().toLowerCase()
  const found = items.filter((action) =>
    `${action.name} ${action.content}`.toLowerCase().includes(query),
  )

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => {
        showToast({ title: 'Action deleted', description: `${deleting.name} was removed.` })
        setDeleting(null)
      },
    })
  }

  return (
    <PageShell
      header={
        <PageHeader
          icon={<path d={boltPath} />}
          title="Actions"
          subtitle="Instructions that you write once and run on any project."
        >
          <Button onClick={() => setDialog({ action: null })} className="px-5 py-2.5">
            <Icon>
              <path d={plusPath} />
            </Icon>
            New Action
          </Button>
        </PageHeader>
      }
    >
      {isPending ? (
        <Loading className="py-10" />
      ) : error ? (
        <p role="alert" className="py-10 text-center text-red-400">
          Could not load the actions: {error.message}
        </p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-muted/40 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Icon className="size-6">
              <path d={boltPath} />
            </Icon>
          </span>
          <p className="font-semibold">No actions yet</p>
          <p className="text-sm text-muted">Create one to run it on your projects.</p>
        </div>
      ) : (
        <>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search actions..."
            className="w-full sm:max-w-sm"
          />
          {found.length === 0 && <p className="py-10 text-center text-muted">No actions found.</p>}
          <MotionList className="flex flex-col gap-4">
            {found.map((action) => (
              <MotionItem
                key={action.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-4 hover:border-brand/60 focus-within:border-brand"
              >
                <button
                  type="button"
                  onClick={() => setDialog({ action })}
                  aria-label={`Edit ${action.name}`}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="hidden sm:block">
                    <IconTile>
                      <path d={boltPath} />
                    </IconTile>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{action.name}</span>
                    <span className="block truncate">{summary(action.content)}</span>
                    <span className="block truncate text-sm text-muted">
                      Updated {timeAgo(action.updatedAt)}
                    </span>
                  </span>
                </button>
                <ActionMenu
                  label={`More options for ${action.name}`}
                  items={[
                    {
                      label: 'Edit',
                      icon: <path d={pencilPath} />,
                      onSelect: () => setDialog({ action }),
                    },
                    {
                      label: 'Delete',
                      icon: <path d={trashPath} />,
                      onSelect: () => {
                        remove.reset()
                        setDeleting(action)
                      },
                      danger: true,
                    },
                  ]}
                />
              </MotionItem>
            ))}
          </MotionList>
        </>
      )}

      <ActionDialog
        open={dialog !== null}
        action={dialog?.action ?? null}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete action?"
        description={`${deleting?.name ?? 'This action'} and its file will be deleted. This cannot be undone.`}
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
