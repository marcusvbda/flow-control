import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Icon, { chevronRightPath } from './Icon'

interface Crumb {
  label: string
  // The last crumb is the current page: it has no link.
  to?: string
  icon?: ReactNode
}

// Path to the current screen. Every crumb but the last one is a link.
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-2.5">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={item.label} className="flex min-w-0 items-center gap-2.5">
              {index > 0 && (
                <Icon className="size-4 text-muted">
                  <path d={chevronRightPath} />
                </Icon>
              )}
              {last || !item.to ? (
                <span aria-current={last ? 'page' : undefined} className="truncate font-medium">
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="flex items-center gap-2.5 text-white/85 transition hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
                >
                  {item.icon && <Icon>{item.icon}</Icon>}
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
