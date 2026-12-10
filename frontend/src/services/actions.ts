import { api, apiJson } from './backend'
import type { RunChoice } from './runOptions'

export type RunKind = 'plan' | 'wave' | 'task'

// A run of a flow: the planning, or the tasks of a wave (or one task). There can be several.
export interface RunStatus {
  id: string
  status: 'running' | 'done' | 'failed'
  kind: RunKind
  // The wave or the task that was asked to run.
  target: string
  // The task that is being done (or where the run stopped), and all the tasks of the run.
  task: string
  queue: string[]
  exitCode: number | null
  startedAt: string
  // The provider works in a terminal inside the app, which can be shown.
  terminal: boolean
}

// A run that is going on now, in any flow.
export interface ActiveRun {
  projectId: string
  flowId: string
  kind: RunKind
  task: string
}

const runsUrl = (projectId: string, flowId: string) =>
  `/api/projects/${encodeURIComponent(projectId)}/flows/${encodeURIComponent(flowId)}/runs`

const run = (
  projectId: string,
  flowId: string,
  kind: RunKind,
  target: string,
  choice: RunChoice,
  feedback = '',
) => apiJson<RunStatus>(runsUrl(projectId, flowId), 'POST', { kind, target, feedback, ...choice })

// What the buttons of the app call. The prompts are not here: the backend builds them from the
// files of the project, and the text of each one is in backend/prompts/.
export const actions = {
  // Opens a terminal that runs the provider with the model and the effort that were chosen. The
  // provider writes the plan of the flow (plan.md) and the terminal closes when it ends.
  plan: (projectId: string, flowId: string, choice: RunChoice) =>
    run(projectId, flowId, 'plan', '', choice),

  // Plans again: the provider changes the plan that is there as "feedback" says.
  replan: (projectId: string, flowId: string, choice: RunChoice, feedback: string) =>
    run(projectId, flowId, 'plan', '', choice, feedback),

  // Does the tasks of the wave that are left, one at a time, each in a terminal of its own.
  runWave: (projectId: string, flowId: string, waveId: string, choice: RunChoice) =>
    run(projectId, flowId, 'wave', waveId, choice),

  runTask: (projectId: string, flowId: string, taskId: string, choice: RunChoice) =>
    run(projectId, flowId, 'task', taskId, choice),

  // Stops a run, or forgets how it ended.
  stop: (projectId: string, flowId: string, runId: string) =>
    api<RunStatus[]>(`${runsUrl(projectId, flowId)}/${runId}`, { method: 'DELETE' }),
}

export function fetchRuns(projectId: string, flowId: string) {
  return api<RunStatus[]>(runsUrl(projectId, flowId))
}

export function fetchActiveRuns() {
  return api<ActiveRun[]>('/api/runs/active')
}
