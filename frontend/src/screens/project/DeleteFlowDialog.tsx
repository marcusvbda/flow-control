import { useQuery } from '@tanstack/react-query'
import ConfirmDialog from '../../components/ConfirmDialog'
import { fetchActiveRuns } from '../../services/actions'
import { useDeleteFlow, type Flow } from '../../services/flows'
import { useToastStore } from '../../stores/toast'

// Asks before deleting a flow, and says when that also stops work that is running in it.
export default function DeleteFlowDialog({
  projectId,
  flow,
  onClose,
  onDeleted,
}: {
  projectId: string
  // The flow to delete: with none, the window is closed.
  flow: Flow | null
  onClose: () => void
  onDeleted?: () => void
}) {
  const remove = useDeleteFlow(projectId)
  const showToast = useToastStore((state) => state.show)
  // Asked again each time the window opens: what is running changes.
  const { data: active = [] } = useQuery({
    queryKey: ['active-runs'],
    queryFn: fetchActiveRuns,
    enabled: flow !== null,
    staleTime: 0,
    gcTime: 0,
  })
  const running = active.some((run) => run.projectId === projectId && run.flowId === flow?.id)

  function close() {
    remove.reset()
    onClose()
  }

  function confirm() {
    if (!flow) return
    remove.mutate(flow.id, {
      onSuccess: () => {
        showToast({ title: 'Flow deleted', description: `${flow.name} was removed.` })
        close()
        onDeleted?.()
      },
    })
  }

  return (
    <ConfirmDialog
      open={flow !== null}
      title="Delete flow?"
      description={`${flow?.name ?? 'This flow'} and its folder will be deleted from the workspace. This cannot be undone.`}
      warning={
        running ? 'Something is running in this flow. Deleting it stops that work.' : undefined
      }
      confirmLabel={running ? 'Stop and delete' : 'Delete'}
      pendingLabel="Deleting..."
      pending={remove.isPending}
      error={remove.error?.message}
      onConfirm={confirm}
      onCancel={close}
    />
  )
}
