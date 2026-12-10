import type { ReactNode } from 'react'
import Button from '../../components/Button'
import Icon, { sparkleShapes } from '../../components/Icon'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'

// To reject a plan: the user writes what is wrong, chooses with what to plan again, and the
// provider gets the project, the plan that is there and what was written.
export default function RejectPlanDialog({
  open,
  feedback,
  onFeedback,
  settings,
  canReplan,
  onReplan,
  onClose,
}: {
  open: boolean
  feedback: string
  onFeedback: (text: string) => void
  // The pickers of provider, model and effort (or why there are none).
  settings: ReactNode
  canReplan: boolean
  onReplan: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} extraWide title="What is wrong with this plan?" onClose={onClose}>
      <div className="mt-5 flex min-w-0 flex-col gap-4">
        <MarkdownEditor
          label="What is wrong with the plan"
          value={feedback}
          onChange={onFeedback}
          placeholder={
            'Say what to change.\n\nFor example:\n- Task 1.2 should reuse the existing hook\n- Add tests as a wave of their own'
          }
        />
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          {settings}
          <Button
            onClick={onReplan}
            disabled={!canReplan || !feedback.trim()}
            className="ml-auto px-6 py-2.5"
          >
            <Icon className="size-4">{sparkleShapes}</Icon>
            Replan
          </Button>
        </div>
      </div>
    </Modal>
  )
}
