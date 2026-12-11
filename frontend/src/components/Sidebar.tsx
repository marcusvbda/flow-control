import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Icon, { boltPath, folderPath, gearShapes, terminalPath } from './Icon'
import { GlassLens } from './liquid-glass'
import Logo from './Logo'
import PrivacyNotice from './PrivacyNotice'

// "also": other routes that belong to the item (a project is inside Projects).
const items: { to: string; label: string; icon: ReactNode; end?: boolean; also?: string }[] = [
  { to: '/', label: 'Projects', icon: <path d={folderPath} />, end: true, also: '/projects' },
  { to: '/actions', label: 'Actions', icon: <path d={boltPath} /> },
  { to: '/providers', label: 'AI Providers', icon: <path d={terminalPath} /> },
  { to: '/settings', label: 'Settings', icon: gearShapes },
]

function isAlso(prefix: string | undefined, pathname: string) {
  return prefix !== undefined && (pathname === prefix || pathname.startsWith(`${prefix}/`))
}

// Always visible: it stays in place while the screen next to it changes. The active item follows
// the current route, and a lens of glass travels to it when the route changes (GlassLens on our
// own markup: the items fill the width and read from the left, as a menu does).
export default function Sidebar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const active = items.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)) || isAlso(item.also, pathname))

  return (
    // On a narrow screen it is a bar with only the icons, so that the screen has room.
    <aside className="flex w-16 shrink-0 flex-col gap-8 border-r border-line px-2 pt-10 pb-4 [[data-mac-desktop]_&]:pt-16 sm:w-56 sm:px-3 lg:w-64 lg:px-4">
      <div className="flex justify-center sm:block sm:px-3">
        <Logo />
      </div>

      <nav aria-label="Main">
        <div role="tablist" aria-orientation="vertical" aria-label="Main" data-glass-host="" className="relative isolate flex flex-col gap-1">
          <GlassLens value={active?.to ?? null} orientation="vertical" />
          {items.map((item) => {
            const selected = item === active
            return (
              <button
                key={item.to}
                type="button"
                role="tab"
                aria-selected={selected}
                title={item.label}
                onClick={() => navigate(item.to)}
                className={`relative flex h-10 w-full cursor-pointer items-center justify-center gap-3 rounded-xl text-sm font-semibold outline-none select-none focus-visible:ring-2 focus-visible:ring-brand sm:justify-start sm:px-3 ${
                  selected
                    ? 'text-on-brand [[data-glass-traveling]_&]:text-white/55'
                    : 'text-white/55 hover:bg-white/5 hover:text-white'
                }`}
              >
                {selected && (
                  <span
                    aria-hidden="true"
                    data-glass-highlight=""
                    className="absolute inset-0 rounded-xl bg-brand [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <Icon className="relative z-20 size-5 shrink-0">{item.icon}</Icon>
                {/* The name stays for screen readers when the bar has only the icons. */}
                <span className="relative z-20 sr-only truncate sm:not-sr-only">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <PrivacyNotice />
    </aside>
  )
}
