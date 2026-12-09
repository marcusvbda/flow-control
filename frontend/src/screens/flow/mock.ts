// Mock data, until the backend has the waves and tasks of each flow.
export type TaskStatus = 'todo' | 'doing' | 'done'

export interface Task {
  id: string
  title: string
  tags: string[]
  status: TaskStatus
}

export interface Wave {
  id: string
  code: string
  title: string
  tasks: Task[]
}

function tasks(prefix: string, list: [string, TaskStatus, ...string[]][]): Task[] {
  return list.map(([title, status, ...tags], index) => ({
    id: `${prefix}-${index + 1}`,
    title,
    status,
    tags,
  }))
}

export const wavesByFlow: Record<string, Wave[]> = {
  'fc-001': [
    {
      id: 'w1',
      code: 'Wave 01',
      title: 'Foundation',
      tasks: tasks('w1', [
        ['Define project structure', 'done', 'Core'],
        ['Set up repository', 'done', 'DevOps'],
        ['Configure tooling', 'done', 'DevOps'],
        ['Write architecture doc', 'done', 'Docs'],
        ['Design data model', 'done', 'Backend'],
        ['Set up CI', 'done', 'DevOps'],
        ['Create base UI shell', 'done', 'Frontend'],
        ['Document conventions', 'done', 'Docs'],
      ]),
    },
    {
      id: 'w2',
      code: 'Wave 02',
      title: 'Backend & Core',
      tasks: tasks('w2', [
        ['Create project service', 'todo', 'Backend'],
        ['Implement flow service', 'todo', 'Backend'],
        ['Setup FastAPI structure', 'doing', 'Backend'],
        ['Create file manager', 'doing', 'Backend', 'Core'],
        ['Setup Python environment', 'done', 'DevOps'],
        ['Configure SQLite', 'done', 'Backend'],
        ['Implement config loader', 'done', 'Core'],
      ]),
    },
    {
      id: 'w3',
      code: 'Wave 03',
      title: 'Frontend (React)',
      tasks: tasks('w3', [
        ['Set up Vite + React', 'done', 'Frontend'],
        ['Configure Tailwind', 'done', 'Frontend'],
        ['Create app layout', 'done', 'Frontend'],
        ['Build the sidebar', 'done', 'Frontend'],
        ['Projects screen', 'doing', 'Frontend'],
        ['Providers screen', 'doing', 'Frontend'],
        ['Settings screen', 'todo', 'Frontend'],
        ['Project screen', 'todo', 'Frontend'],
        ['Flow screen', 'todo', 'Frontend'],
        ['Toasts', 'todo', 'Frontend'],
      ]),
    },
    {
      id: 'w4',
      code: 'Wave 04',
      title: 'Integration & Providers',
      tasks: tasks('w4', [
        ['Connect the backend API', 'todo', 'Backend', 'Frontend'],
        ['Provider health checks', 'todo', 'Backend'],
        ['Run flows in the terminal', 'todo', 'Core'],
        ['Usage tracking', 'todo', 'Backend'],
        ['Notifications', 'todo', 'Frontend'],
        ['Error handling', 'todo', 'Core'],
      ]),
    },
    {
      id: 'w5',
      code: 'Wave 05',
      title: 'Polish & Release',
      tasks: tasks('w5', [
        ['Polish UI states', 'todo', 'Frontend'],
        ['Write user docs', 'todo', 'Docs'],
        ['Package the desktop app', 'todo', 'DevOps'],
        ['Release checklist', 'todo', 'DevOps'],
      ]),
    },
  ],
}

export type WaveStatus = 'completed' | 'in-progress' | 'todo'

// Numbers shown for a wave or for a whole flow, derived from its tasks.
export function progressOf(tasks: Task[]) {
  const done = tasks.filter((task) => task.status === 'done').length
  const started = tasks.some((task) => task.status !== 'todo')
  const status: WaveStatus =
    tasks.length > 0 && done === tasks.length ? 'completed' : started ? 'in-progress' : 'todo'
  return {
    done,
    total: tasks.length,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    status,
  }
}
