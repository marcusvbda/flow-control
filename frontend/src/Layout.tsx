import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import AttentionNotice from './components/AttentionNotice'
import Sidebar from './components/Sidebar'
import TerminalDock from './components/TerminalDock'

// Shared by all screens: the sidebar and the terminals at the bottom stay fixed and only the
// current screen, in <Outlet />, scrolls. Each screen comes in with a short fade, and starts at the top.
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
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
        <TerminalDock />
      </div>
      <AttentionNotice />
    </div>
  )
}
