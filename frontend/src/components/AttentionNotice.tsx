import { Link, useLocation } from 'react-router'
import type { ActiveRun } from '../services/actions'
import { useBootstrap } from '../services/bootstrap'
import { useActiveRuns } from '../services/run'
import Icon, { chevronRightPath } from './Icon'
import StatusDot from './StatusDot'

// What waits, in the words of the screens.
function what(run: ActiveRun) {
  if (run.kind === 'action') return `Action ${run.title}${run.flowId && ` · ${run.flowId}`}`
  return `${run.task ? `Task ${run.task}` : 'Planning'} · ${run.flowId}`
}

// The screen of a run: of its flow, or, for an action, of its project.
function screenOf(run: ActiveRun) {
  const project = `/projects/${run.projectId}`
  if (!run.flowId) return project
  return `${project}/flows/${run.flowId}`
}

// Shown while a provider waits for the user on another screen (its own screen says it where the
// run is, and this would cover its terminal). Each line goes there. It floats over everything, so
// it is the one element with a deep shadow; amber, the colour of what waits for the user.
export default function AttentionNotice() {
  const { data: runs = [] } = useActiveRuns()
  const { data: settings } = useBootstrap()
  const { pathname } = useLocation()
  const current = decodeURIComponent(pathname)
  const waiting = runs.filter((run) => run.waiting && screenOf(run) !== current)

  if (waiting.length === 0) return null

  return (
    <aside
      aria-label="Waiting for you"
      className="fixed right-4 bottom-[calc(var(--dock-height,0px)+1rem)] z-40 flex max-h-[50dvh] w-80 max-w-[calc(100vw-2rem)] animate-rise flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-raised shadow-[0_20px_60px_rgb(0_0_0/0.55)]"
    >
      <p
        role="status"
        className="flex items-center gap-2.5 border-b border-line px-4 py-3 text-sm font-semibold text-amber-200"
      >
        <StatusDot status="attention" />
        {waiting.length === 1
          ? 'A provider is waiting for you'
          : `${waiting.length} providers are waiting for you`}
      </p>
      <ul className="scroll-minimal flex flex-col overflow-x-hidden overflow-y-auto p-1.5">
        {waiting.map((run) => (
          <li key={`${run.projectId}/${run.flowId}/${run.task}/${run.title}`}>
            <Link
              to={screenOf(run).split('/').map(encodeURIComponent).join('/')}
              className="group flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-white/6 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ink">{what(run)}</span>
                <span className="block truncate text-xs text-muted">
                  {settings?.projects?.find((item) => item.id === run.projectId)?.name}
                </span>
              </span>
              <Icon className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-amber-200">
                <path d={chevronRightPath} />
              </Icon>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
