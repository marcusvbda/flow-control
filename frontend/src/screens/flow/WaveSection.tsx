import Button from '../../components/Button'
import Icon, { chevronRightPath, layersOutlineShapes, playPath } from '../../components/Icon'
import { AnimatePresence, motion } from 'motion/react'
import { MotionItem } from '../../components/motion'
import ProgressBar from '../../components/ProgressBar'
import Spinner from '../../components/Spinner'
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
  onToggleTask,
  onOpenTask,
  runOf,
  blockedBy,
  frozen,
  onRun,
  onStop,
  onDismiss,
}: {
  wave: Wave
  code: string
  open: boolean
  onToggleOpen: () => void
  onToggleTask: (taskId: string, done: boolean) => void
  onOpenTask: (taskId: string) => void
  runOf: (taskId: string) => TaskRun
  // Why the wave cannot be run now.
  blockedBy: string | undefined
  // The plan is being rewritten: nothing in it can be changed.
  frozen: boolean
  onRun: () => void
  // Stops the run of a task of the wave.
  onStop: (taskId: string) => void
  // Clears the notice of a task whose run stopped.
  onDismiss: (taskId: string) => void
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
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggleOpen}
          className="flex cursor-pointer items-center gap-4 rounded-md text-left focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Icon className={`size-6 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}>
            <path d={chevronRightPath} />
          </Icon>
          <Icon className="size-8 text-brand">{layersOutlineShapes}</Icon>
          <h2 className="text-lg font-semibold">{name}</h2>
        </button>

        <WaveStatusPill status={status} />

        <span className="ml-auto">
          {done} / {total} tasks
        </span>
        <ProgressBar value={percent} className="w-64 max-w-full" />
        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
          {running.map((task) => (
            <div key={task.id} className="flex items-center gap-2">
              <span role="status" className="flex items-center gap-2 text-sm text-violet-200">
                <Spinner />
                Running {task.id}
              </span>
              <Button
                variant="secondary"
                onClick={() => onStop(task.id)}
                aria-label={`Stop task ${task.id}`}
                className="px-4 py-1.5 text-sm"
              >
                Stop
              </Button>
            </div>
          ))}
          {runnable && (
            <Button
              variant="secondary"
              onClick={onRun}
              disabled={blockedBy !== undefined}
              aria-label={`Run ${name}`}
              title={blockedBy}
              className="px-4 py-1.5 text-sm"
            >
              <Icon className="size-4">
                <path d={playPath} />
              </Icon>
              Run Wave
            </Button>
          )}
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
                  frozen={frozen}
                  onOpen={onOpenTask}
                  onToggle={onToggleTask}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionItem>
  )
}
