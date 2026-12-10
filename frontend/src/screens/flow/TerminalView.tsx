import { FitAddon } from '@xterm/addon-fit'
import { Terminal } from '@xterm/xterm'
import '@xterm/xterm/css/xterm.css'
import { useEffect, useRef } from 'react'
import { useBackendStore } from '../../stores/backend'

// What a terminal sends: the server sends bytes of output and, at the end, {"type": "exit"}.
function terminalUrl(projectId: string, flowId: string | undefined, runId: string) {
  const { url, token } = useBackendStore.getState()
  const base = (url || window.location.origin).replace(/^http/, 'ws')
  // A run of an action is not of a flow.
  const flow = flowId ? `/flows/${encodeURIComponent(flowId)}` : ''
  const path = `/api/projects/${encodeURIComponent(projectId)}${flow}/runs/${runId}/terminal`
  return `${base}${path}?token=${encodeURIComponent(token ?? '')}`
}

// The terminal where the provider works, inside the screen. The user sees it work and can answer
// what it asks. It shows the session that is going on when it appears: give it a new "key" for a
// new session. It fills the size of "className".
export default function TerminalView({
  projectId,
  flowId,
  runId,
  className = '',
}: {
  projectId: string
  flowId?: string
  runId: string
  className?: string
}) {
  const container = useRef<HTMLDivElement>(null)

  // One xterm and one WebSocket for as long as it is on the screen. Hiding it loses nothing.
  useEffect(() => {
    const element = container.current
    if (!element) return
    const terminal = new Terminal({
      cursorBlink: true,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: 13,
      scrollback: 5000,
      theme: { background: '#0d0e13', foreground: '#e6e6eb', cursor: '#9870fb' },
    })
    const fit = new FitAddon()
    terminal.loadAddon(fit)
    terminal.open(element)

    const socket = new WebSocket(terminalUrl(projectId, flowId, runId))
    socket.binaryType = 'arraybuffer'
    const send = (message: object) => {
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
    }
    const resize = () => {
      // Hidden or still being laid out: there is no size to fit.
      if (element.offsetWidth === 0 || element.offsetHeight === 0) return
      fit.fit()
      send({ type: 'resize', cols: terminal.cols, rows: terminal.rows })
    }

    socket.onopen = () => {
      resize()
      terminal.focus()
    }
    socket.onmessage = (event) => {
      if (typeof event.data === 'string') {
        const message = JSON.parse(event.data) as { type: string; code: number }
        if (message.type === 'exit') {
          terminal.write(`\r\n\x1b[2m[The provider ended with code ${message.code}]\x1b[0m\r\n`)
        }
      } else {
        terminal.write(new Uint8Array(event.data as ArrayBuffer))
      }
    }
    const typed = terminal.onData((data) => send({ type: 'input', data }))
    const observer = new ResizeObserver(resize)
    observer.observe(element)

    return () => {
      observer.disconnect()
      typed.dispose()
      socket.close()
      terminal.dispose()
    }
  }, [projectId, flowId, runId])

  return <div ref={container} className={`min-w-0 ${className}`} />
}
