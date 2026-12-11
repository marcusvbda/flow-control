import Icon, { circleShapes, progressCircleShapes } from '../../components/Icon'
import type { Task, TaskStatus } from '../../services/flows'
import type { TaskRun } from './progress'
import TaskCard from './TaskCard'
import EmptyState from '../../components/EmptyState'

const columns = {
  todo: {
    label: 'To Do',
    icon: circleShapes,
    iconClass: 'text-muted',
    className: 'border-line bg-surface/40',
    empty: ['Nothing to do', 'No task is waiting to start.'],
  },
  doing: {
    label: 'Doing',
    icon: progressCircleShapes,
    iconClass: 'text-sky-400',
    className: 'border-sky-400/30 bg-sky-400/5',
    empty: ['Nothing running', 'Run a task, its wave or all waves.'],
  },
  done: {
    label: 'Done',
    icon: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-4-9 3 3 5-6" />,
    iconClass: 'text-emerald-400',
    className: 'border-emerald-400/30 bg-emerald-400/5',
    empty: ['Nothing done yet', 'Finished tasks show up here.'],
  },
}

// One column of the board of a wave.
export default function TaskColumn({
  status,
  tasks,
  runOf,
  waitingOf,
  onOpen,
}: {
  status: TaskStatus
  tasks: Task[]
  runOf: (taskId: string) => TaskRun
  waitingOf: (taskId: string) => boolean
  onOpen: (taskId: string) => void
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
      {tasks.length === 0 ? (
        <EmptyState compact icon={column.icon} title={column.empty[0]}>
          {column.empty[1]}
        </EmptyState>
      ) : (
        // A wave can have many tasks: the column scrolls by itself. The padding keeps the shadows.
        <ul className="-m-1 flex max-h-[min(32rem,70dvh)] flex-col gap-3 overflow-x-hidden overflow-y-auto p-1 *:shrink-0">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              run={runOf(task.id)}
              waiting={waitingOf(task.id)}
              onOpen={() => onOpen(task.id)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
