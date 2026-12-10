import Icon, { circleShapes, progressCircleShapes } from '../../components/Icon'
import type { Task, TaskStatus } from '../../services/flows'
import type { TaskRun } from './progress'
import TaskCard from './TaskCard'

const columns = {
  todo: {
    label: 'To Do',
    icon: circleShapes,
    iconClass: 'text-muted',
    className: 'border-line bg-surface/40',
  },
  doing: {
    label: 'Doing',
    icon: progressCircleShapes,
    iconClass: 'text-sky-400',
    className: 'border-sky-400/30 bg-sky-400/5',
  },
  done: {
    label: 'Done',
    icon: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-4-9 3 3 5-6" />,
    iconClass: 'text-emerald-400',
    className: 'border-emerald-400/30 bg-emerald-400/5',
  },
}

// One column of the board of a wave.
export default function TaskColumn({
  status,
  tasks,
  runOf,
  frozen,
  onOpen,
  onToggle,
}: {
  status: TaskStatus
  tasks: Task[]
  runOf: (taskId: string) => TaskRun
  frozen: boolean
  onOpen: (taskId: string) => void
  onToggle: (taskId: string, done: boolean) => void
}) {
  const column = columns[status]

  return (
    <section
      aria-label={column.label}
      className={`flex min-h-48 flex-col gap-3 rounded-xl border p-4 ${column.className}`}
    >
      <header className="flex items-center gap-3">
        <Icon className={`size-6 ${column.iconClass}`}>{column.icon}</Icon>
        <h3 className="font-semibold">{column.label}</h3>
        <span className="rounded-full bg-line px-2.5 text-sm">{tasks.length}</span>
      </header>
      <ul className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            run={runOf(task.id)}
            // While a run has the task, the plan is its to write.
            locked={frozen || ['running', 'queued'].includes(runOf(task.id) ?? '')}
            onOpen={() => onOpen(task.id)}
            onToggle={(done) => onToggle(task.id, done)}
          />
        ))}
      </ul>
    </section>
  )
}
