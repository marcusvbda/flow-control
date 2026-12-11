import type { ReactNode } from 'react'
import Icon from './Icon'

// What a screen or a list shows when it has nothing: what is missing, why, and what fills it.
// "compact" is for a part of a screen, such as a column or a panel.
export default function EmptyState({
  icon,
  title,
  children,
  action,
  compact = false,
}: {
  // The shapes of the icon of what is missing.
  icon: ReactNode
  title: string
  children?: ReactNode
  action?: ReactNode
  compact?: boolean
}) {
  if (compact) {
    return (
      <div className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg border border-dashed border-muted/30 px-4 py-6 text-center">
        <Icon className="mb-1 size-6 text-muted">{icon}</Icon>
        <p className="text-sm font-medium wrap-anywhere">{title}</p>
        {children && <div className="max-w-sm text-sm text-muted">{children}</div>}
        {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
      </div>
    )
  }
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 rounded-xl border border-dashed border-muted/40 px-6 py-12 text-center">
      {/* Tiles in layers, as in the logo: the place of the things that will be here. */}
      <div aria-hidden="true" className="relative mb-2 flex size-20 items-center justify-center">
        <span className="absolute inset-2 -rotate-12 rounded-2xl border border-line bg-surface/60" />
        <span className="absolute inset-2 rotate-12 rounded-2xl border border-brand/30 bg-brand/10" />
        <span className="relative flex size-16 items-center justify-center rounded-2xl border border-brand/50 bg-surface text-brand">
          <Icon className="size-8">{icon}</Icon>
        </span>
      </div>
      <h2 className="text-xl font-semibold wrap-anywhere">{title}</h2>
      {children && <div className="max-w-md text-muted">{children}</div>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
