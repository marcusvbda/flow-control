import Icon, { warningShapes } from '../../components/Icon'
import ProgressBar from '../../components/ProgressBar'
import Spinner from '../../components/Spinner'
import type { Task } from '../../services/flows'
import type { TaskRun } from './progress'

const styles = {
  todo: 'border-line bg-surface/60 hover:border-brand/70 hover:bg-surface',
  doing: 'border-sky-400/50 bg-sky-400/5 hover:border-sky-400 hover:bg-sky-400/10',
  done: 'border-emerald-400/40 bg-emerald-400/5 hover:border-emerald-400 hover:bg-emerald-400/10',
}

// A task: clicking it opens all its details (and its terminal, while it runs). Its status is the one
// of the plan, which only the provider changes.
export default function TaskCard({
  task,
  run,
  waiting,
  onOpen,
}: {
  task: Task
  run: TaskRun
  // The provider is waiting for the user, in the terminal of the task.
  waiting: boolean
  onOpen: () => void
}) {
  const done = task.status === 'done'

  return (
    <li
      className={`relative rounded-lg border p-3 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-brand ${waiting ? 'border-amber-400 bg-amber-400/10 shadow-lg shadow-amber-400/10' : run === 'running' ? 'border-brand bg-brand/10 shadow-lg shadow-brand/20' : styles[task.status]}`}
    >
      <div className="min-w-0">
        {/* Its "after" covers the whole card, so a click anywhere on it opens the details. */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpen}
          className={`cursor-pointer text-left wrap-break-word outline-none after:absolute after:inset-0 after:rounded-lg ${done ? 'text-white/80 line-through' : ''}`}
        >
          <span className="mr-2 text-muted">{task.id}</span>
          {task.title}
        </button>
        <ProgressBar value={task.progress} className="mt-2" />
        {waiting && (
          <p role="status" className="mt-2 flex items-center gap-2 text-sm text-amber-300">
            <Icon className="size-4">{warningShapes}</Icon>
            Needs your attention · open to answer
          </p>
        )}
        {run === 'running' && !waiting && (
          <p role="status" className="mt-2 flex items-center gap-2 text-sm text-brand-soft">
            <Spinner />
            Running · open to see the terminal
          </p>
        )}
        {run === 'queued' && <p className="mt-2 text-sm text-muted">Queued</p>}
        {run === 'stopped' && (
          <p className="mt-2 text-sm text-red-300">Stopped before finishing · open to see why</p>
        )}
        {task.tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {task.tags.map((tag) => (
              <li key={tag} className="rounded-md bg-line/70 px-2.5 py-0.5 text-sm">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
