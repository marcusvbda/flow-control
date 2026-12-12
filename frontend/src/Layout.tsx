import { Outlet } from 'react-router'
import AttentionNotice from './components/AttentionNotice'
import CommandPalette from './components/CommandPalette'
import Sidebar from './components/Sidebar'
import TerminalDock from './components/TerminalDock'

// The desktop app on macOS draws the page under the title bar (Overlay in tauri.conf.json), so the
// page's light runs to the top edge with no band. The window is then dragged by this strip, the
// height of the title bar. Windows keeps its own title bar and needs none.
const macDesktop = '__TAURI_INTERNALS__' in window && navigator.userAgent.includes('Mac')

// Shared by all screens: the sidebar and the terminals at the bottom stay fixed. Each screen
// (PageShell) has its own top bar and scrolls its own content, so a new screen starts at the top.
export default function Layout() {
  return (
    // "overflow-hidden": the window itself never scrolls (the screens do), also when the glow of
    // a glass button at the right edge reaches a few pixels past it.
    <div data-mac-desktop={macDesktop || undefined} className="flex h-dvh overflow-hidden text-ink">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </main>
        <TerminalDock />
      </div>
      <AttentionNotice />
      <CommandPalette />
      {macDesktop && (
        <div data-tauri-drag-region aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-7" />
      )}
    </div>
  )
}
