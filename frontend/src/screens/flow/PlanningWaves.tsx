import Button from '../../components/Button'

// What a flow shows while its plan is being made in the terminal. The screen is listening: when
// the terminal ends, the waves appear here by themselves. The three waves of the logo light up in
// turn while it works: the waves this flow is about to get.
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
      role="status"
      className="flex animate-rise flex-col items-center gap-3 rounded-2xl border border-line bg-surface/50 px-6 py-14 text-center"
    >
      <svg
        viewBox="20 20 60 60"
        aria-hidden="true"
        className="waves-loader mb-2 size-14"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M28 27.5 50 40.5 72 27.5" stroke="#00a19c" />
        <path d="M28 43.5 50 56.5 72 43.5" stroke="#c9ced3" />
        <path d="M28 59.5 50 72.5 72 59.5" stroke="#5d646b" />
      </svg>
      <h2 id="planning-title" className="text-lg font-semibold text-ink">
        Planning this flow
      </h2>
      <p className="max-w-lg text-sm leading-relaxed text-muted">
        The provider is working in the terminal below. When it finishes, the waves and tasks of the
        plan appear here, waiting for your approval.
      </p>
      <Button variant="secondary" onClick={onStop} disabled={stopping} className="mt-3">
        Stop planning
      </Button>
    </section>
  )
}
