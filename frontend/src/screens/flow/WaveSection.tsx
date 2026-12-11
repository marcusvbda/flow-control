import Button from '../../components/Button'
import Icon, {
  chevronRightPath,
  layersOutlineShapes,
  playPath,
  sparkleShapes,
} from '../../components/Icon'
import { AnimatePresence, motion } from 'motion/react'
import { MotionItem } from '../../components/motion'
import ProgressBar from '../../components/ProgressBar'
import type { TaskStatus, Wave } from '../../services/flows'
import { progressOf, type TaskRun } from './progress'
import TaskColumn from './TaskColumn'
import WaveStatusPill from './WaveStatusPill'

const statuses: TaskStatus[] = ['todo', 'doing', 'done']

const borders = {
  completed: 'border-emerald-400/50 bg-emerald-400/5',
  'in-progress': 'border-brand/60 bg-surface/60',
  todo: 'border-line bg-surface/60',
}

// A wave: the header (always visible) and, when open, the board with its tasks.
export default function WaveSection({
  wave,
  code,
  open,
  onToggleOpen,
  onOpenTask,
  runOf,
  waitingOf,
  blockedBy,
  onRun,
  onStop,
  onDismiss,
  onReplan,
}: {
  wave: Wave
  code: string
  open: boolean
  onToggleOpen: () => void
  onOpenTask: (taskId: string) => void
  runOf: (taskId: string) => TaskRun
  // Whether the provider of the task is waiting for the user.
  waitingOf: (taskId: string) => boolean
  // Why the wave cannot be run now.
  blockedBy: string | undefined
  onRun: () => void
  // Stops the run of a task of the wave.
  onStop: (taskId: string) => void
  // Clears the notice of a task whose run stopped.
  onDismiss: (taskId: string) => void
  // Opens the replan of the wave. None while the plan cannot be changed.
  onReplan?: () => void
}) {
  const { done, total, percent, status } = progressOf(wave.tasks)
  const name = `${code} · ${wave.title}`
  const bodyId = `${wave.id}-board`
  const running = wave.tasks.filter((task) => runOf(task.id) === 'running')
  // What a run of the wave would do now: not what is done, running or waiting its turn.
  const runnable = wave.tasks.some(
    (task) => task.status !== 'done' && !['running', 'queued'].includes(runOf(task.id) ?? ''),
  )
  const stopped = wave.tasks.find((task) => runOf(task.id) === 'stopped')

  return (
    <MotionItem className={`rounded-xl border ${borders[status]}`}>
      {/* A click anywhere in the header opens and closes the wave, except on its buttons. The
          keyboard does it with the button of the title. */}
      <div
        onClick={(event) => {
          if (!(event.target as Element).closest('button')) onToggleOpen()
        }}
        className={`flex cursor-pointer flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 transition-colors hover:bg-white/3 ${open ? 'rounded-t-xl' : 'rounded-xl'}`}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggleOpen}
          className="flex max-w-full min-w-0 cursor-pointer items-center gap-4 rounded-md text-left max-sm:gap-2 focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Icon
            className={`size-6 shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          >
            <path d={chevronRightPath} />
          </Icon>
          <Icon className="size-8 shrink-0 text-brand max-sm:hidden">{layersOutlineShapes}</Icon>
          <h2 className="min-w-0 text-lg font-semibold wrap-anywhere">{name}</h2>
        </button>

        <WaveStatusPill
          status={status}
          running={running.map((task) => task.id)}
          waiting={running.some((task) => waitingOf(task.id))}
        />

        {/* The progress is always the last thing, at the right edge, so that the bars of all the
            waves line up. The buttons come before it. */}
        <div className="ml-auto flex min-h-10 max-w-full min-w-0 flex-wrap items-center justify-end gap-x-5 gap-y-3">
          {running.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => running.forEach((task) => onStop(task.id))}
              aria-label={`Stop ${name}`}
              className="px-4! py-1.5! text-sm max-sm:px-3!"
            >
              Stop
            </Button>
          )}
          {onReplan && (
            <Button
              variant="secondary"
              onClick={onReplan}
              aria-label={`Replan ${name}`}
              className="px-4! py-1.5! text-sm max-sm:px-3!"
            >
              <Icon className="size-4">{sparkleShapes}</Icon>
              Replan
            </Button>
          )}
          {runnable && (
            <Button
              variant="secondary"
              onClick={onRun}
              disabled={blockedBy !== undefined}
              aria-label={`Run ${name}`}
              title={blockedBy}
              className="px-4! py-1.5! text-sm max-sm:px-3!"
            >
              <Icon className="size-4">
                <path d={playPath} />
              </Icon>
              Run Wave
            </Button>
          )}
          <div className="flex max-w-full min-w-0 flex-wrap items-center justify-end gap-x-5 gap-y-2">
            <span className="min-w-24 text-right tabular-nums">
              {done} / {total} tasks
            </span>
            <ProgressBar value={percent} className="w-64 max-w-full" />
          </div>
        </div>
        {stopped && (
          <div className="flex w-full flex-wrap items-center justify-end gap-3 text-sm">
            <p role="alert" className="text-red-300">
              Task {stopped.id} stopped before finishing. Open it to see the terminal.
            </p>
            <Button
              variant="secondary"
              onClick={() => onDismiss(stopped.id)}
              className="px-4 py-1.5"
            >
              Dismiss
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            key="board"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="grid gap-4 border-t border-line p-4 lg:grid-cols-3">
              {statuses.map((taskStatus) => (
                <TaskColumn
                  key={taskStatus}
                  status={taskStatus}
                  tasks={wave.tasks.filter((task) => task.status === taskStatus)}
                  runOf={runOf}
                  waitingOf={waitingOf}
                  onOpen={onOpenTask}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionItem>
  )
}
