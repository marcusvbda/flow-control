import { FitAddon } from '@xterm/addon-fit'
import { Terminal } from '@xterm/xterm'
import '@xterm/xterm/css/xterm.css'
import { useEffect, useRef } from 'react'
import { useBackendStore } from '../stores/backend'

// Where the terminal of a run is. A run of an action is not of a flow.
export function runTerminalPath(projectId: string, flowId: string | undefined, runId: string) {
  const flow = flowId ? `/flows/${encodeURIComponent(flowId)}` : ''
  return `/api/projects/${encodeURIComponent(projectId)}${flow}/runs/${runId}/terminal`
}

// What a terminal sends: the server sends bytes of output, and text messages about them.
function terminalUrl(path: string) {
  const { url, token } = useBackendStore.getState()
  const base = (url || window.location.origin).replace(/^http/, 'ws')
  return `${base}${path}?token=${encodeURIComponent(token ?? '')}`
}

type Message =
  { type: 'size'; cols: number; rows: number } | { type: 'ready' } | { type: 'exit'; code: number }

// How long the size has to stay the same before the provider is told about it, so that it does
// not draw its screen again at every step of an animation.
const RESIZE_DELAY = 120

// A terminal inside the screen: the one where a provider works, which the user sees and can answer,
// or a shell that the user opened. It shows the session that is going on when it appears: give it a
// new "key" for a new session. It fills the size of "className".
export default function TerminalView({
  path,
  program = 'provider',
  focusOnReady = true,
  focusRequest = 0,
  className = '',
}: {
  path: string
  // What runs in it, to say that it ended.
  program?: 'provider' | 'shell'
  // Whether the keyboard goes to the terminal when it appears.
  focusOnReady?: boolean
  // Each new number above zero sends the keyboard to the terminal.
  focusRequest?: number
  className?: string
}) {
  // It has no padding or border: the terminal measures it to know how many columns and rows fit.
  const container = useRef<HTMLDivElement>(null)
  const xterm = useRef<Terminal>(null)

  // One xterm and one WebSocket for as long as it is on the screen. Hiding it loses nothing.
  useEffect(() => {
    const element = container.current
    if (!element) return
    const terminal = new Terminal({
      cursorBlink: true,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: 12,
      scrollback: 5000,
      theme: { background: '#0d0e13', foreground: '#e6e6eb', cursor: '#9870fb' },
    })
    const fit = new FitAddon()
    terminal.loadAddon(fit)
    terminal.open(element)
    xterm.current = terminal

    const socket = new WebSocket(terminalUrl(path))
    socket.binaryType = 'arraybuffer'
    const send = (message: object) => {
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
    }

    // Nothing is fitted until what was printed before is drawn, at the sizes it was printed in.
    let ready = false
    let replayed = false
    let shown = false
    let sentSize = ''
    let timer: number | undefined

    const resize = () => {
      // Hidden or still being laid out: there is no size to fit.
      if (!ready || element.offsetWidth === 0 || element.offsetHeight === 0) return
      fit.fit()
      const size = `${terminal.cols}x${terminal.rows}`
      if (size === sentSize) return
      sentSize = size
      send({ type: 'resize', cols: terminal.cols, rows: terminal.rows })
    }
    const resizeSoon = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(resize, RESIZE_DELAY)
    }
    // Draws everything again: the lines that xterm has, and the screen of the provider.
    const repaint = () => {
      resize()
      terminal.refresh(0, terminal.rows - 1)
      send({ type: 'redraw' })
    }

    socket.onmessage = (event) => {
      if (typeof event.data !== 'string') {
        replayed ||= !ready
        terminal.write(new Uint8Array(event.data as ArrayBuffer))
        return
      }
      const message = JSON.parse(event.data) as Message
      // "write" with nothing: it runs after what was written before it is drawn.
      if (message.type === 'size') {
        terminal.write('', () => terminal.resize(message.cols, message.rows))
      } else if (message.type === 'ready') {
        terminal.write('', () => {
          ready = true
          if (replayed) repaint()
          else resize()
          if (focusOnReady) terminal.focus()
        })
      } else if (message.type === 'exit') {
        terminal.write(`\r\n\x1b[2m[The ${program} ended with code ${message.code}]\x1b[0m\r\n`)
      }
    }
    const typed = terminal.onData((data) => send({ type: 'input', data }))
    const sizes = new ResizeObserver(resizeSoon)
    sizes.observe(element)
    // Minimized, behind a tab or scrolled away, and then shown again.
    const visibility = new IntersectionObserver(([entry]) => {
      const back = entry.isIntersecting && !shown
      shown = entry.isIntersecting
      if (back && ready) {
        window.clearTimeout(timer)
        timer = window.setTimeout(repaint, RESIZE_DELAY)
      }
    })
    visibility.observe(element)

    return () => {
      window.clearTimeout(timer)
      sizes.disconnect()
      visibility.disconnect()
      typed.dispose()
      socket.close()
      terminal.dispose()
      xterm.current = null
    }
  }, [path, program, focusOnReady])

  useEffect(() => {
    if (focusRequest > 0) xterm.current?.focus()
  }, [focusRequest])

  return (
    <div className={`min-w-0 ${className}`}>
      <div ref={container} className="size-full min-w-0 overflow-hidden" />
    </div>
  )
}
