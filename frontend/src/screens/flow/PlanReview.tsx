import Button from '../../components/Button'
import Icon, {
  checkCirclePath,
  documentShapes,
  replanShapes,
  warningShapes,
} from '../../components/Icon'
import Spinner from '../../components/Spinner'

// Where the plan stands: waiting for the user to approve or reject it, being rewritten, or
// approved. Nothing runs until it is approved, so waiting is the loudest state on the screen.
export default function PlanReview({
  approved,
  replanning,
  approving,
  onRead,
  onApprove,
  onReject,
  replanBlocked,
  findings,
}: {
  approved: boolean
  replanning: boolean
  approving: boolean
  onRead: () => void
  onApprove: () => void
  onReject: () => void
  // The plan cannot be changed while something runs.
  replanBlocked: boolean
  // How many tasks the validation added, when it rejected the work.
  findings: number
}) {
  if (replanning) {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl border border-brand/35 bg-brand/8 px-4 py-3 text-sm"
      >
        <Spinner className="size-4" />
        <p className="min-w-0 text-ink">
          Replanning this flow. The new waves and tasks appear here when it ends.
        </p>
      </div>
    )
  }

  if (approved) {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <p role="status" className="flex items-center gap-1.5 font-medium text-emerald-300">
          <Icon className="size-4">
            <path d={checkCirclePath} />
          </Icon>
          Plan approved
        </p>
        <span aria-hidden="true" className="h-4 w-px bg-line-strong" />
        <button
          type="button"
          onClick={onRead}
          className="flex cursor-pointer items-center gap-1.5 rounded-md text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Icon className="size-4">{documentShapes}</Icon>
          Read plan
        </button>
        <button
          type="button"
          onClick={onReject}
          disabled={replanBlocked}
          title={replanBlocked ? 'Something is running in this flow' : undefined}
          className="flex cursor-pointer items-center gap-1.5 rounded-md text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon className="size-4">{replanShapes}</Icon>
          Replan flow
        </button>
      </div>
    )
  }

  return (
    <section
      aria-labelledby="review-title"
      className="flex min-w-0 animate-rise flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-amber-400/35 bg-amber-400/6 px-4 py-3.5"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
        <Icon className="size-[1.1rem]">{warningShapes}</Icon>
      </span>
      <div className="min-w-0 flex-1 basis-60">
        <h2 id="review-title" className="font-semibold text-ink">
          {findings > 0 ? 'The validation rejected the work' : 'The plan is ready for your review'}
        </h2>
        <p className="text-sm text-ink-2">
          {findings > 0
            ? `${findings === 1 ? '1 task was' : `${findings} tasks were`} added to fix what it found. Approve the plan to run ${findings === 1 ? 'it' : 'them'}.`
            : 'Nothing runs until you approve it. Read it, or open the tasks below to see what each one will do.'}
        </p>
      </div>
      <div className="ml-auto flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onRead}>
          <Icon className="size-4">{documentShapes}</Icon>
          Read plan
        </Button>
        <Button variant="dangerOutline" onClick={onReject} disabled={replanBlocked}>
          Reject
        </Button>
        <Button onClick={onApprove} disabled={approving}>
          <Icon className="size-4">
            <path d="m5 12 5 5 9-10" />
          </Icon>
          Approve plan
        </Button>
      </div>
    </section>
  )
}
