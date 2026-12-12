import { Link } from 'react-router'
import Icon, { chevronRightPath } from './Icon'

export interface Crumb {
  label: string
  to: string
}

// The way back up, above the title of a screen: small and quiet, the title is what is read.
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-1 min-w-0">
      <ol className="flex min-w-0 flex-wrap items-center gap-1 text-sm text-muted">
        {items.map((item, index) => (
          <li key={item.to} className="flex min-w-0 items-center gap-1">
            {index > 0 && (
              <Icon className="size-3.5 shrink-0 opacity-60">
                <path d={chevronRightPath} />
              </Icon>
            )}
            <Link
              to={item.to}
              className="max-w-64 truncate rounded transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
