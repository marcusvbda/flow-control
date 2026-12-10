import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useLocation } from 'react-router'
import { fetchActiveRuns, type ActiveRun } from '../services/actions'
import { useBootstrap } from '../services/bootstrap'
import Icon, { arrowRightPath, warningShapes } from './Icon'

// What waits, in the words of the screens.
function what(run: ActiveRun) {
  if (run.kind === 'action') return `Action ${run.title}`
  if (run.kind === 'changes') return `Changes · ${run.flowId}`
  return `${run.task ? `Task ${run.task}` : 'Planning'} · ${run.flowId}`
}

// The screen of a run: of its flow (or of its code review), or, for an action, of its project.
function screenOf(run: ActiveRun) {
  const project = `/projects/${run.projectId}`
  if (!run.flowId) return project
  return `${project}/flows/${run.flowId}${run.kind === 'changes' ? '/review' : ''}`
}

// Shown while a provider waits for the user on another screen (its own screen says it where the
// run is, and this would cover its terminal). Each line goes there.
export default function AttentionNotice() {
  const { data: runs = [] } = useQuery({
    queryKey: ['active-runs'],
    queryFn: fetchActiveRuns,
    refetchInterval: 3000,
  })
  const { data: settings } = useBootstrap()
  const { pathname } = useLocation()
  const current = decodeURIComponent(pathname)
  const waiting = runs.filter((run) => run.waiting && screenOf(run) !== current)

  return (
    <AnimatePresence>
      {waiting.length > 0 && (
        <motion.aside
          aria-label="Waiting for you"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed right-4 bottom-4 z-40 flex max-h-[50dvh] w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 overflow-x-hidden overflow-y-auto rounded-xl border border-amber-400/60 bg-surface p-3 shadow-lg shadow-black/50"
        >
          <p role="status" className="flex items-center gap-2 font-semibold text-amber-300">
            <Icon className="size-5">{warningShapes}</Icon>
            Needs your attention
          </p>
          <ul className="flex flex-col gap-1">
            {waiting.map((run) => (
              <li key={`${run.projectId}/${run.flowId}/${run.task}/${run.title}`}>
                <Link
                  to={screenOf(run).split('/').map(encodeURIComponent).join('/')}
                  className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-line focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{what(run)}</span>
                    <span className="block truncate text-muted">
                      {settings?.projects?.find((item) => item.id === run.projectId)?.name}
                    </span>
                  </span>
                  <Icon className="size-4 text-amber-300">
                    <path d={arrowRightPath} />
                  </Icon>
                </Link>
              </li>
            ))}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
