import Button from '../../components/Button'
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
    <section
      aria-labelledby="empty-waves-title"
      className="flex flex-col items-center gap-4 px-4 py-16 text-center"
    >
      <span className="flex size-20 items-center justify-center rounded-2xl bg-brand/15 text-brand">
        <Icon className="size-10">{layersShapes}</Icon>
      </span>
      <h2 id="empty-waves-title" className="text-2xl font-bold tracking-tight">
        No waves in this flow yet
      </h2>
      <p className="max-w-xl text-lg text-muted">
        Start by planning this flow. The planner will analyze the context and create the waves and
        tasks for implementation.
      </p>
      {notice && (
        <p
          role="alert"
          className="max-w-xl rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-red-200"
        >
          {notice}
        </p>
      )}
      <Button onClick={onPlan} disabled={disabled} className="mt-2 px-8">
        <Icon>{sparkleShapes}</Icon>
        Plan Flow
      </Button>
    </section>
  )
}
