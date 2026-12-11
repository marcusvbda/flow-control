import Button from '../../components/Button'
import Icon, {
  checkCirclePath,
  documentShapes,
  sparkleShapes,
  warningShapes,
} from '../../components/Icon'
import Spinner from '../../components/Spinner'

// Where the plan stands: waiting for the user to approve or reject it, being rewritten, or
// approved. Nothing runs until it is approved.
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
        className="flex items-center gap-3 rounded-xl border border-brand/50 bg-brand/10 px-4 py-3"
      >
        <Spinner className="size-5" />
        <p className="min-w-0">
          Replanning this flow. The new waves and tasks appear here when it ends.
        </p>
      </div>
    )
  }

  if (approved) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p
          role="status"
          className="flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-sm font-medium text-emerald-300"
        >
          <Icon className="size-4">
            <path d={checkCirclePath} />
          </Icon>
          Plan approved
        </p>
        <Button variant="secondary" onClick={onRead} className="gap-2! px-3! py-1! text-sm">
          <Icon className="size-4">{documentShapes}</Icon>
          Read plan
        </Button>
        <Button
          variant="secondary"
          onClick={onReject}
          disabled={replanBlocked}
          title={replanBlocked ? 'Something is running in this flow' : undefined}
          className="gap-2! px-3! py-1! text-sm"
        >
          <Icon className="size-4">{sparkleShapes}</Icon>
          Replan flow
        </Button>
      </div>
    )
  }

  return (
    <section
      aria-labelledby="review-title"
      className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-amber-400/50 bg-amber-400/10 px-4 py-3"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
        <Icon className="size-6">{warningShapes}</Icon>
      </span>
      <div className="min-w-0 flex-1 basis-60">
        <h2 id="review-title" className="font-semibold">
          {findings > 0
            ? 'The validation rejected the work'
            : 'This plan is waiting for your review'}
        </h2>
        <p className="text-sm text-white/75">
          {findings > 0
            ? `${findings === 1 ? '1 task was' : `${findings} tasks were`} added to fix what it found. Approve the plan to run ${findings === 1 ? 'it' : 'them'}.`
            : 'Nothing runs until you approve it. Open the tasks to read what they will do.'}
        </p>
      </div>
      <div className="ml-auto flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onRead} className="px-5 py-2.5 max-sm:px-3">
          <Icon className="size-4">{documentShapes}</Icon>
          Read plan
        </Button>
        <Button
          variant="dangerOutline"
          onClick={onReject}
          disabled={replanBlocked}
          className="px-5 py-2.5 max-sm:px-3"
        >
          Reject
        </Button>
        <Button onClick={onApprove} disabled={approving} className="px-5 py-2.5 max-sm:px-3">
          <Icon className="size-4">
            <path d="m5 12 5 5 9-10" />
          </Icon>
          Approve plan
        </Button>
      </div>
    </section>
  )
}
