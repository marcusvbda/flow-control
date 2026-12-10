import Icon, { chevronRightPath, ellipsisShapes, layersOutlineShapes } from '../../components/Icon'
import { AnimatePresence, motion } from 'motion/react'
import { MotionItem } from '../../components/motion'
import IconButton from '../../components/IconButton'
import ProgressBar from '../../components/ProgressBar'
import type { TaskStatus, Wave } from '../../services/flows'
import { progressOf } from './progress'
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
}: {
  wave: Wave
  code: string
  open: boolean
  onToggleOpen: () => void
  onToggleTask: (taskId: string, done: boolean) => void
}) {
  const { done, total, percent, status } = progressOf(wave.tasks)
  const name = `${code} · ${wave.title}`
  const bodyId = `${wave.id}-board`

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
        <ProgressBar value={percent} className="w-64" />
        <IconButton label={`More options for ${name}`}>{ellipsisShapes}</IconButton>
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
