import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useBootstrap } from '../services/bootstrap'
import {
  SHELL_TITLE_LENGTH,
  useCloseShell,
  useOpenShell,
  useRenameShell,
  useShells,
  type Shell,
} from '../services/shells'
import { useShellDock } from '../stores/shells'
import ConfirmDialog from './ConfirmDialog'
import Icon, { chevronDownPath, pencilPath, plusPath, terminalPath } from './Icon'
import TerminalView from './TerminalView'

// The height of the terminals until the user drags the dock's edge: about a quarter of a low
// window, never more than 16rem. What the user chose is kept, and never covers more than 70% of
// the window.
const DEFAULT_HEIGHT = 'min(16rem, 28dvh)'
const MIN_HEIGHT = 120
const MAX_SHARE = 0.7
const HEIGHT_KEY = 'vibeflow-dock-height'
const STEP = 24

function savedHeight() {
  const value = Number(localStorage.getItem(HEIGHT_KEY))
  return Number.isFinite(value) && value >= MIN_HEIGHT ? value : null
}
const clampHeight = (value: number) =>
  Math.round(Math.min(Math.max(value, MIN_HEIGHT), window.innerHeight * MAX_SHARE))
const closePath = 'M6 6l12 12M18 6 6 18'

const iconButton =
  'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 max-sm:size-11'

// The terminals that the user opened, in tabs, at the bottom of every screen. They keep working,
// and keep their output, while the user goes from screen to screen or minimizes the panel.
export default function TerminalDock() {
  const { data: shells = [] } = useShells()
  const { data: settings } = useBootstrap()
  const { activeId, collapsed, focusRequest, show, setCollapsed } = useShellDock()
  const openShell = useOpenShell()
  const renameShell = useRenameShell()
  const closeShell = useCloseShell()
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [closing, setClosing] = useState<Shell | null>(null)
  const dock = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // px chosen by the user, or null for the default.
  const [chosen, setChosen] = useState<number | null>(savedHeight)
  const [dragging, setDragging] = useState(false)
  const tabs = useRef(new Map<string, HTMLButtonElement>())

  const active = shells.find((shell) => shell.id === activeId) ?? shells.at(-1)
  const any = shells.length > 0

  // What floats over the bottom of the window stays above the panel.
  useEffect(() => {
    const element = dock.current
    if (!element) return
    const root = document.documentElement.style
    const sizes = new ResizeObserver(() =>
      root.setProperty('--dock-height', `${element.offsetHeight}px`),
    )
    sizes.observe(element)
    return () => {
      sizes.disconnect()
      root.removeProperty('--dock-height')
    }
  }, [any])

  // The tab that is shown is in sight, also when there are more lines of tabs than fit.
  const activeTab = active?.id
  useEffect(() => {
    if (activeTab) tabs.current.get(activeTab)?.scrollIntoView({ block: 'nearest' })
  }, [activeTab])

  if (!active) return null

  const panelHeight = chosen ? `min(${chosen}px, ${MAX_SHARE * 100}dvh)` : DEFAULT_HEIGHT

  function choose(value: number | null) {
    setChosen(value)
    if (value === null) localStorage.removeItem(HEIGHT_KEY)
    else localStorage.setItem(HEIGHT_KEY, String(value))
  }

  // Dragging the top edge of the dock: up makes the terminals taller.
  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !panel.current) return
    event.preventDefault()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    const startY = event.clientY
    const startHeight = panel.current.offsetHeight
    setDragging(true)
    // No text of the page is selected on the way, and the cursor stays the resize one.
    const body = document.body.style
    body.userSelect = 'none'
    body.cursor = 'row-resize'
    const move = (next: PointerEvent) => choose(clampHeight(startHeight + startY - next.clientY))
    const end = () => {
      setDragging(false)
      body.userSelect = ''
      body.cursor = ''
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', end)
      handle.removeEventListener('pointercancel', end)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', end)
    handle.addEventListener('pointercancel', end)
  }

  function onResizeKey(event: KeyboardEvent) {
    const current = panel.current?.offsetHeight ?? MIN_HEIGHT
    const moves: Record<string, number> = {
      ArrowUp: current + STEP,
      ArrowDown: current - STEP,
      Home: MIN_HEIGHT,
      End: window.innerHeight * MAX_SHARE,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    choose(clampHeight(moves[event.key]))
  }

  // What a terminal was opened for, to say it where the name of the tab may not.
  function origin(shell: Shell) {
    if (shell.providerId) {
      const provider = settings?.providers?.find((item) => item.id === shell.providerId)
      return { kind: 'provider', name: provider?.name, target: { providerId: shell.providerId } }
    }
    const project = settings?.projects?.find((item) => item.id === shell.projectId)
    return { kind: 'project', name: project?.name, target: { projectId: shell.projectId } }
  }
  const another = origin(active)
  const anotherLabel = `New terminal ${another.kind === 'provider' ? 'with' : 'in'} ${another.name ?? `this ${another.kind}`}`

  function close(shell: Shell) {
    // The tab at the side is shown next.
    const index = shells.findIndex((item) => item.id === shell.id)
    const next = shells[index + 1] ?? shells[index - 1]
    closeShell.mutate(shell.id, {
      onSuccess: () => {
        if (next && shell.id === active?.id) useShellDock.setState({ activeId: next.id })
      },
    })
  }

  function finishRename(shell: Shell, title: string) {
    setRenamingId(null)
    const clean = title.trim()
    if (clean && clean !== shell.title) renameShell.mutate({ id: shell.id, title: clean })
  }

  function onTabKey(event: KeyboardEvent, index: number) {
    if (event.key === 'F2') {
      event.preventDefault()
      setRenamingId(shells[index].id)
      return
    }
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: shells.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    const next = shells[(moves[event.key] + shells.length) % shells.length]
    show(next.id, false)
    tabs.current.get(next.id)?.focus()
  }

  return (
    <section
      ref={dock}
      aria-label="Terminals"
      className="relative shrink-0 animate-rise border-t border-line-strong bg-[#101215]"
    >
      {/* The top edge resizes the terminals: drag it, or focus it and use the arrows.
          A double click goes back to the default height. */}
      {!collapsed && (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize the terminals"
          aria-valuemin={MIN_HEIGHT}
          aria-valuenow={panel.current?.offsetHeight}
          tabIndex={0}
          title="Drag to resize. Double-click for the default height."
          onPointerDown={startResize}
          onDoubleClick={() => choose(null)}
          onKeyDown={onResizeKey}
          className="group absolute inset-x-0 -top-1.5 z-10 h-3 cursor-row-resize touch-none outline-none"
        >
          <span
            className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-brand transition-opacity duration-150 ${dragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-60 group-focus-visible:opacity-100'}`}
          />
        </div>
      )}
      {/* On a narrow screen the tabs get a line of their own, below the buttons. */}
      <div className="flex items-start gap-2 px-3 py-1.5 max-sm:flex-wrap">
        <Icon className="mt-1.5 size-5 text-muted max-sm:hidden">
          <path d={terminalPath} />
        </Icon>
        {/* Many tabs go to new lines, a few at a time in sight: the panel never scrolls sideways. */}
        <div
          role="tablist"
          aria-label="Open terminals"
          className="scroll-minimal -m-1 flex max-h-26 min-w-0 flex-1 flex-wrap gap-1 overflow-x-hidden overflow-y-auto p-1 max-sm:order-last max-sm:basis-full"
        >
          {shells.map((shell, index) => {
            const selected = shell.id === active.id
            return (
              <div
                key={shell.id}
                role="presentation"
                className={`flex max-w-full min-w-0 items-center rounded-md transition-colors ${selected ? 'bg-white/8' : 'hover:bg-white/4'}`}
              >
                {renamingId === shell.id ? (
                  <input
                    autoFocus
                    aria-label="Terminal name"
                    defaultValue={shell.title}
                    maxLength={SHELL_TITLE_LENGTH}
                    onFocus={(event) => event.target.select()}
                    onBlur={(event) => finishRename(shell, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                      if (event.key === 'Escape') {
                        event.currentTarget.value = shell.title
                        event.currentTarget.blur()
                      }
                    }}
                    className="m-0.5 h-7 w-44 min-w-0 rounded border border-brand bg-canvas px-2 text-sm outline-none max-sm:h-10"
                  />
                ) : (
                  <button
                    type="button"
                    role="tab"
                    id={`shell-tab-${shell.id}`}
                    aria-selected={selected}
                    aria-controls={`shell-panel-${shell.id}`}
                    tabIndex={selected ? 0 : -1}
                    ref={(element) => {
                      if (element) tabs.current.set(shell.id, element)
                      else tabs.current.delete(shell.id)
                    }}
                    title={`${shell.title} (${origin(shell).kind}: ${origin(shell).name ?? 'removed'}). Double-click to rename.`}
                    onClick={() => show(shell.id)}
                    onDoubleClick={() => setRenamingId(shell.id)}
                    onKeyDown={(event) => onTabKey(event, index)}
                    className={`flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-md pr-1 pl-3 text-sm focus-visible:outline-2 focus-visible:outline-brand max-sm:h-11 ${selected ? 'text-white' : 'text-muted hover:text-white'}`}
                  >
                    <span className="max-w-48 truncate">{shell.title}</span>
                    {shell.ended && <span className="shrink-0 text-xs text-muted">(ended)</span>}
                  </button>
                )}
                {selected && renamingId !== shell.id && (
                  <button
                    type="button"
                    aria-label={`Rename terminal ${shell.title}`}
                    title="Rename"
                    onClick={() => setRenamingId(shell.id)}
                    className={iconButton}
                  >
                    <Icon className="size-3.5">
                      <path d={pencilPath} />
                    </Icon>
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Close terminal ${shell.title}`}
                  title="Close"
                  // An ended shell has nothing to stop.
                  onClick={() => (shell.ended ? close(shell) : setClosing(shell))}
                  className={iconButton}
                >
                  <Icon className="size-3.5">
                    <path d={closePath} />
                  </Icon>
                </button>
              </div>
            )
          })}
        </div>
        <button
          type="button"
          aria-label={anotherLabel}
          title={anotherLabel}
          disabled={openShell.isPending}
          onClick={() => openShell.mutate(another.target)}
          className={`${iconButton} max-sm:ml-auto`}
        >
          <Icon className="size-4">
            <path d={plusPath} />
          </Icon>
        </button>
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm text-muted hover:bg-line hover:text-white focus-visible:outline-2 focus-visible:outline-brand max-sm:h-11"
        >
          {collapsed ? 'Show' : 'Minimize'}
          <Icon
            className={`size-4 transition-transform duration-300 max-sm:hidden ${collapsed ? 'rotate-180' : ''}`}
          >
            <path d={chevronDownPath} />
          </Icon>
        </button>
      </div>
      {/* Every terminal keeps its size while it is not shown, so it is not refitted. */}
      <div
        ref={panel}
        style={{ height: collapsed ? 0 : panelHeight }}
        // The panel slides shut and open instead of jumping (the terminals keep their size). While
        // its edge is dragged it follows the pointer, with no delay.
        className={`overflow-hidden bg-well ease-out-soft motion-reduce:transition-none ${dragging ? '' : 'transition-[height] duration-260'}`}
        inert={collapsed}
      >
        <div style={{ height: panelHeight }} className="relative">
          {shells.map((shell) => (
            <div
              key={shell.id}
              role="tabpanel"
              id={`shell-panel-${shell.id}`}
              aria-labelledby={`shell-tab-${shell.id}`}
              className={`absolute inset-0 px-3 py-2 ${shell.id === active.id ? '' : 'invisible'}`}
            >
              <TerminalView
                path={`/api/shells/${shell.id}/terminal`}
                program="shell"
                focusOnReady={false}
                focusRequest={shell.id === active.id ? focusRequest : 0}
                className="h-full"
              />
            </div>
          ))}
        </div>
      </div>
      <ConfirmDialog
        open={closing !== null}
        title={`Close "${closing?.title}"?`}
        description="The shell ends, anything running in it is stopped and its output is lost."
        confirmLabel="Close terminal"
        onConfirm={() => {
          if (closing) close(closing)
          setClosing(null)
        }}
        onCancel={() => setClosing(null)}
      />
    </section>
  )
}
