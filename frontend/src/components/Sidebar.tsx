import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import Icon, { boltPath, folderPath, gearShapes, terminalPath } from './Icon'
import InfoTip from './InfoTip'
import Logo from './Logo'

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
// the current route.
export default function Sidebar() {
  const { pathname } = useLocation()

  return (
    // On a narrow screen it is a bar with only the icons, so that the screen has room.
    <aside className="flex w-16 shrink-0 flex-col gap-8 border-r border-line px-2 pt-10 pb-4 sm:w-56 sm:px-4 lg:w-64">
      <div className="flex justify-center sm:block sm:px-2">
        <Logo />
      </div>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center justify-center gap-4 rounded-lg px-0 py-3 text-lg sm:justify-start sm:px-4 font-medium transition focus-visible:outline-2 focus-visible:outline-brand ${
                    isActive || isAlso(item.also, pathname)
                      ? 'bg-brand/50 text-white'
                      : 'text-white/85 hover:bg-surface'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`size-6 ${isActive || isAlso(item.also, pathname) ? 'text-white' : 'text-muted'}`}
                    >
                      {item.icon}
                    </Icon>
                    <span className="sr-only sm:not-sr-only">{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto hidden rounded-xl border border-line p-3 text-xs sm:block">
        <p className="flex items-center gap-2 font-semibold">
          <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          Local · Private
          <InfoTip id="privacy-tip" text="Everything runs on this machine." />
        </p>
        <p className="mt-2 leading-relaxed" aria-describedby="privacy-tip">
          None of your project data is stored outside your machine.
        </p>
      </div>
    </aside>
  )
}
