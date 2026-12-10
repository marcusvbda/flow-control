import { useId } from 'react'
import type { Task } from '../../services/flows'

const styles = {
  todo: 'border-line bg-surface/60',
  doing: 'border-sky-400/50 bg-sky-400/5',
  done: 'border-emerald-400/40 bg-emerald-400/5',
}

// A task: the checkbox marks it as done (or sends it back to To Do).
export default function TaskCard({
  task,
  onToggle,
}: {
  task: Task
  onToggle: (done: boolean) => void
}) {
  const id = useId()
  const done = task.status === 'done'

  return (
    <li className={`flex items-start gap-3 rounded-lg border p-3 ${styles[task.status]}`}>
      <input
        id={id}
        type="checkbox"
        checked={done}
        onChange={(event) => onToggle(event.target.checked)}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-emerald-400"
      />
      <div className="min-w-0">
        <label
          htmlFor={id}
          className={`cursor-pointer ${done ? 'text-white/80 line-through' : ''}`}
        >
          {task.title}
        </label>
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
