import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import AttentionNotice from './components/AttentionNotice'
import Sidebar from './components/Sidebar'
import TerminalDock from './components/TerminalDock'

// Shared by all screens: the sidebar and the terminals at the bottom stay fixed and only the
// current screen, in <Outlet />, scrolls. Each screen starts at the top.
export default function Layout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex h-dvh text-white">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main
          ref={main}
          className="scroll-minimal min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
        >
          <Outlet />
        </main>
        <TerminalDock />
      </div>
      <AttentionNotice />
    </div>
  )
}
