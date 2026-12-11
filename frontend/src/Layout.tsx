import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import AttentionNotice from './components/AttentionNotice'
import Sidebar from './components/Sidebar'
import TerminalDock from './components/TerminalDock'

// The desktop app on macOS draws the page under the title bar (Overlay in tauri.conf.json), so the
// page's light runs to the top edge with no band. The window is then dragged by this strip, the
// height of the title bar. Windows keeps its own title bar and needs none.
const macDesktop = '__TAURI_INTERNALS__' in window && navigator.userAgent.includes('Mac')

// Shared by all screens: the sidebar and the terminals at the bottom stay fixed and only the
// current screen, in <Outlet />, scrolls. Each screen starts at the top.
export default function Layout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div data-mac-desktop={macDesktop || undefined} className="flex h-dvh text-white">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col [[data-mac-desktop]_&]:pt-5">
        <main
          ref={main}
          className="scroll-minimal min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
        >
          <Outlet />
        </main>
        <TerminalDock />
      </div>
      <AttentionNotice />
      {macDesktop && <div data-tauri-drag-region aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-7" />}
    </div>
  )
}
