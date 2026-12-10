import type { ReactNode } from 'react'
import Icon from './Icon'

// Icon, title and subtitle of a screen. "children" goes to the right (wraps below when tight).
export default function PageHeader({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode
  title: string
  subtitle: string
  children?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <div className="flex min-w-0 items-center gap-4">
        <Icon className="size-12 text-brand">{icon}</Icon>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-muted">{subtitle}</p>
        </div>
      </div>
      {children}
    </header>
  )
}
