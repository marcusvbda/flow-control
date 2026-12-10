import ProgressBar from '../../components/ProgressBar'
import Spinner from '../../components/Spinner'
import type { Task } from '../../services/flows'
import type { TaskRun } from './progress'

const styles = {
  todo: 'border-line bg-surface/60 hover:border-brand/70 hover:bg-surface',
  doing: 'border-sky-400/50 bg-sky-400/5 hover:border-sky-400 hover:bg-sky-400/10',
  done: 'border-emerald-400/40 bg-emerald-400/5 hover:border-emerald-400 hover:bg-emerald-400/10',
}

// A task: clicking it opens all its details (and its terminal, while it runs), and the checkbox
// marks it as done (or sends it back to To Do).
export default function TaskCard({
  task,
  run,
  locked,
  onOpen,
  onToggle,
}: {
  task: Task
  run: TaskRun
  // While the provider works, the plan is its to write.
  locked: boolean
  onOpen: () => void
  onToggle: (done: boolean) => void
}) {
  const done = task.status === 'done'

  return (
    <li
      className={`relative flex items-start gap-3 rounded-lg border p-3 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-brand ${run === 'running' ? 'border-brand bg-brand/10 shadow-lg shadow-brand/20' : styles[task.status]}`}
    >
      <input
        type="checkbox"
        checked={done}
        disabled={locked}
        aria-label={`Mark "${task.title}" as done`}
        onChange={(event) => onToggle(event.target.checked)}
        // Above the area of the card that opens the details.
        className="relative z-10 mt-0.5 size-5 shrink-0 cursor-pointer accent-emerald-400 disabled:cursor-not-allowed"
      />
      <div className="min-w-0 flex-1">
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
        {run === 'running' && (
          <p role="status" className="mt-2 flex items-center gap-2 text-sm text-violet-200">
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
