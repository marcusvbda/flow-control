import type { ReactNode } from 'react'
import Button from '../../components/Button'
import Icon, { sparkleShapes } from '../../components/Icon'
import MarkdownEditor from '../../components/MarkdownEditor'
import Modal from '../../components/Modal'

// To plan again all of the flow, a wave or a task: the user writes what to change, chooses with
// what to plan, and the provider gets the project, the plan that is there and what was written.
export default function ReplanDialog({
  open,
  title,
  feedback,
  onFeedback,
  settings,
  canReplan,
  onReplan,
  onClose,
}: {
  open: boolean
  title: string
  feedback: string
  onFeedback: (text: string) => void
  // The pickers of provider, model and effort (or why there are none).
  settings: ReactNode
  canReplan: boolean
  onReplan: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} extraWide title={title} onClose={onClose}>
      <div className="mt-5 flex min-w-0 flex-col gap-4">
        <MarkdownEditor
          label="What should change in the plan"
          value={feedback}
          onChange={onFeedback}
          placeholder={
            'Say what to change.\n\nFor example:\n- Reuse the existing hook\n- Add tests as a task of their own'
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
