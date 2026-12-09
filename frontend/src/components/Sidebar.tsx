import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import Icon, { folderPath, gearShapes, terminalPath } from './Icon'
import InfoTip from './InfoTip'
import Logo from './Logo'

// "also": other routes that belong to the item (a project is inside Projects).
const items: { to: string; label: string; icon: ReactNode; end?: boolean; also?: string }[] = [
  { to: '/', label: 'Projects', icon: <path d={folderPath} />, end: true, also: '/projects' },
  { to: '/providers', label: 'Providers', icon: <path d={terminalPath} /> },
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
    <aside className="flex w-56 shrink-0 flex-col gap-8 border-r border-line px-4 pt-10 pb-4 lg:w-64">
      <div className="px-2">
        <Logo />
      </div>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-4 rounded-lg px-4 py-3 text-lg font-medium transition focus-visible:outline-2 focus-visible:outline-brand ${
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
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto rounded-xl border border-line p-3 text-xs">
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
