import { useState, type ReactNode } from 'react'
import Collapsible from '../../components/Collapsible'
import Icon from '../../components/Icon'
import Markdown from '../../components/Markdown'
import Modal from '../../components/Modal'
import ProgressBar from '../../components/ProgressBar'
import type { Task } from '../../services/flows'
import { readableGuidance } from './readableGuidance'
import { documentShapes } from '../../components/Icon'
import EmptyState from '../../components/EmptyState'

const statuses = {
  todo: { label: 'To Do', style: 'bg-line' },
  doing: { label: 'Doing', style: 'bg-sky-400/15 text-sky-300' },
  done: { label: 'Done', style: 'bg-emerald-400/15 text-emerald-300' },
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">{title}</h3>
      {children}
    </section>
  )
}

function Details({ task }: { task: Task }) {
  return (
    // Only the text scrolls, so the title, the close button and the run stay in view.
    <div
      tabIndex={0}
      className="relative min-h-24 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain pr-3 leading-7 text-white/85 outline-none focus-visible:ring-1 focus-visible:ring-brand/60"
    >
      <Collapsible collapsedHeight={288} fadeClassName="from-surface">
        <div className="flex flex-col gap-6">
          {task.guidance && (
            <Section title="Guidance">
              <Markdown className="[&_li]:pl-1 [&_li]:leading-7 [&_li]:marker:text-brand [&_p]:leading-7 [&_ul]:space-y-3 [&_ul]:pl-5">
                {readableGuidance(task.guidance)}
              </Markdown>
            </Section>
          )}
          {task.steps.length > 0 && (
            <Section title="Steps">
              <ul className="flex flex-col gap-2">
                {task.steps.map((step) => (
                  <li
                    key={step.text}
                    className="flex gap-3 rounded-lg border border-line bg-canvas/50 px-3 py-2"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded border ${step.done ? 'border-emerald-400 bg-emerald-400/15 text-emerald-300' : 'border-muted/60'}`}
                    >
                      {step.done && (
                        <Icon className="size-3.5">
                          <path d="M5 12.5 10 17.5 19 7" />
                        </Icon>
                      )}
                    </span>
                    <span className="sr-only">{step.done ? 'Done:' : 'To do:'}</span>
                    <Markdown>{step.text}</Markdown>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {task.doneWhen.length > 0 && (
            <Section title="Done when">
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-emerald-400">
                {task.doneWhen.map((condition) => (
                  <li key={condition} className="pl-1">
                    <Markdown>{condition}</Markdown>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {!task.guidance && task.steps.length === 0 && task.doneWhen.length === 0 && (
            <EmptyState compact icon={documentShapes} title="No details">
              The plan has no details for this task.
            </EmptyState>
          )}
        </div>
      </Collapsible>
    </div>
  )
}

// The terminal of the task, when it has one, and the details, one at a time.
function Body({ task, terminal }: { task: Task; terminal: ReactNode }) {
  const [view, setView] = useState<'terminal' | 'details'>('terminal')
  const shown = terminal ? view : 'details'

  return (
    <div className="mt-5 flex min-h-0 flex-col">
      {terminal && (
        <div className="mb-3 inline-flex shrink-0 gap-1 self-start rounded-lg border border-line p-1">
          {(['terminal', 'details'] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={shown === item}
              onClick={() => setView(item)}
              className={`cursor-pointer rounded-md px-3 py-1 text-sm capitalize focus-visible:outline-2 focus-visible:outline-brand ${shown === item ? 'bg-brand font-semibold' : 'text-muted hover:text-white'}`}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      {/* Hidden, not removed: it keeps its output while the details are read. */}
      {terminal && <div className={shown === 'terminal' ? '' : 'hidden'}>{terminal}</div>}
      {shown === 'details' && <Details task={task} />}
    </div>
  )
}

// Everything about a task: what the plan says, with room to read it, its terminal while it runs
// and, below, how to run it.
export default function TaskDialog({
  task,
  open,
  terminal,
  footer,
  onClose,
}: {
  task: Task
  open: boolean
  terminal?: ReactNode
  footer: ReactNode
  onClose: () => void
}) {
  const status = statuses[task.status]

  return (
    <Modal open={open} extraWide title={`${task.id} · ${task.title}`} onClose={onClose}>
      <div className="mt-3 flex shrink-0 items-center gap-4">
        <span className={`shrink-0 rounded-full px-3 py-0.5 text-sm ${status.style}`}>
          {status.label}
        </span>
        <ProgressBar value={task.progress} className="min-w-0 flex-1" />
      </div>
      {task.tags.length > 0 && (
        <ul aria-label="About this task" className="mt-3 flex shrink-0 flex-wrap gap-2">
          {task.tags.map((tag) => (
            <li key={tag} className="rounded-md bg-line/70 px-2.5 py-0.5 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <Body key={task.id} task={task} terminal={terminal} />

      <div className="mt-5 shrink-0 border-t border-line pt-4">{footer}</div>
    </Modal>
  )
}
