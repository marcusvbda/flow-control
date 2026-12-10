import { useState } from 'react'
import Collapsible from '../../components/Collapsible'
import Icon, { collapsePath, expandPath } from '../../components/Icon'
import Markdown from '../../components/Markdown'
import Modal from '../../components/Modal'
import Spinner from '../../components/Spinner'
import { usePlanDocument, type Flow } from '../../services/flows'

// The whole plan, as a document to read: a narrow column of text, that can take the whole window.
export default function PlanReader({
  projectId,
  flow,
  open,
  onClose,
}: {
  projectId: string
  flow: Flow
  open: boolean
  onClose: () => void
}) {
  const [fullscreen, setFullscreen] = useState(false)
  const { data, error } = usePlanDocument(projectId, flow.id, flow.planUpdatedAt, open)

  return (
    <Modal
      open={open}
      title="Plan"
      extraWide
      fullscreen={fullscreen}
      onClose={onClose}
      actions={
        <button
          type="button"
          aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
          title={fullscreen ? 'Exit full screen' : 'Full screen'}
          onClick={() => setFullscreen(!fullscreen)}
          className="cursor-pointer rounded p-1 text-muted transition hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Icon className="size-5">
            <path d={fullscreen ? collapsePath : expandPath} />
          </Icon>
        </button>
      }
    >
      {/* Focused when it opens, so that the arrow keys scroll the text. */}
      <article
        data-autofocus
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl pt-4 text-base leading-7 text-white/90 outline-none sm:px-4"
      >
        {error ? (
          <p role="alert" className="text-red-400">
            Could not read the plan: {error.message}
          </p>
        ) : data ? (
          <Collapsible collapsedHeight={360} fadeClassName="from-surface">
            <Markdown className="[&_h2]:mt-8 [&_h2]:border-t [&_h2]:border-line [&_h2]:pt-6 [&_h3]:mt-6">
              {data.markdown}
            </Markdown>
          </Collapsible>
        ) : (
          <div role="status" className="flex items-center gap-3">
            <Spinner className="size-5" />
            Loading the plan...
          </div>
        )}
      </article>
    </Modal>
  )
}
