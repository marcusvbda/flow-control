import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import Icon, { layersShapes, sparkleShapes } from '../../components/Icon'

// What a flow shows while it has no waves: it asks to plan the flow.
export default function EmptyWaves({
  onPlan,
  disabled = false,
  notice,
}: {
  onPlan: () => void
  // Planning needs a working provider.
  disabled?: boolean
  // How the last try ended, when it did not give a plan.
  notice?: string
}) {
  return (
    <EmptyState
      icon={layersShapes}
      title="No waves in this flow yet"
      action={
        <Button onClick={onPlan} disabled={disabled} className="px-8">
          <Icon>{sparkleShapes}</Icon>
          Plan Flow
        </Button>
      }
    >
      <p>
        Start by planning this flow. The planner will analyze the context and create the waves and
        tasks for implementation.
      </p>
      {notice && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-red-200"
        >
          {notice}
        </p>
      )}
    </EmptyState>
  )
}
