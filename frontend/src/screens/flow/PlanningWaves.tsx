import Button from '../../components/Button'
import Loading from '../../components/Loading'

// What a flow shows while its plan is being made in the terminal. The screen is listening: when
// the terminal ends, the waves appear here by themselves.
export default function PlanningWaves({
  onStop,
  stopping,
}: {
  onStop: () => void
  stopping: boolean
}) {
  return (
    <section
      aria-labelledby="planning-title"
      className="flex flex-col items-center gap-4 px-4 py-16 text-center"
    >
      <Loading classSpinner="size-14" />
      <h2 id="planning-title" className="text-2xl font-bold tracking-tight">
        Planning this flow
      </h2>
      <p className="max-w-xl text-lg text-muted">
        The provider is working in the terminal below. When it finishes, the terminal closes and the
        waves and tasks of the plan appear here.
      </p>
      <Button variant="secondary" onClick={onStop} disabled={stopping} className="mt-2 px-8">
        Stop waiting
      </Button>
    </section>
  )
}
