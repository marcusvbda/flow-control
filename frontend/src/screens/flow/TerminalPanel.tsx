import { motion } from 'motion/react'
import { useState } from 'react'
import Icon, { chevronDownPath } from '../../components/Icon'
import StatusDot, { type DotStatus } from '../../components/StatusDot'
import TerminalView, { runTerminalPath } from '../../components/TerminalView'

const PANEL_HEIGHT = 352

// The terminal where a provider works, in a panel. It can be minimized: it keeps working and
// keeps its output.
export default function TerminalPanel({
  title,
  status,
  projectId,
  flowId,
  runId,
  running,
  onStop,
}: {
  title: string
  status: DotStatus
  projectId: string
  // None for a run of an action.
  flowId?: string
  runId: string
  // Whether the button stops the run, or only closes what is left of it.
  running: boolean
  onStop: () => void
}) {
  const [minimized, setMinimized] = useState(false)

  return (
    <section
      aria-label={title}
      className="shrink-0 overflow-hidden rounded-xl border border-line bg-[#0d0e13] shadow-2xl shadow-black/50"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <StatusDot status={status} />
        <h2 className="min-w-0 flex-1 truncate font-medium">{title}</h2>
        <button
          type="button"
          aria-expanded={!minimized}
          onClick={() => setMinimized(!minimized)}
          className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted hover:bg-line hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          {minimized ? 'Show' : 'Minimize'}
          <Icon
            className={`size-4 transition-transform duration-300 max-sm:hidden ${minimized ? 'rotate-180' : ''}`}
          >
            <path d={chevronDownPath} />
          </Icon>
        </button>
        <button
          type="button"
          onClick={onStop}
          className="cursor-pointer rounded-md px-2 py-1 text-sm text-muted hover:bg-line hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
        >
          {running ? 'Stop' : 'Close'}
        </button>
      </div>
      {/* The terminal keeps its size while the panel opens and closes, so it is not refitted. */}
      <motion.div
        initial={false}
        animate={{ height: minimized ? 0 : PANEL_HEIGHT }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="overflow-hidden"
        aria-hidden={minimized}
      >
        <div style={{ height: PANEL_HEIGHT }} className="min-w-0 px-3 pb-3">
          <TerminalView path={runTerminalPath(projectId, flowId, runId)} className="h-full" />
        </div>
      </motion.div>
    </section>
  )
}
