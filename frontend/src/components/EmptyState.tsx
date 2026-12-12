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
      <div className="flex min-w-0 flex-col items-center gap-1 px-4 py-6 text-center">
        <Icon className="mb-1 size-5 text-muted/70">{icon}</Icon>
        <p className="text-sm font-medium text-ink-2 wrap-anywhere">{title}</p>
        {children && <div className="max-w-sm text-xs text-muted">{children}</div>}
        {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
      </div>
    )
  }
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-line bg-surface/50 px-6 py-14 text-center">
      {/* Tiles in layers, as the waves of the logo: the place of the things that will be here. */}
      <div aria-hidden="true" className="relative mb-3 flex size-16 items-center justify-center">
        <span className="absolute inset-1.5 -rotate-12 rounded-2xl border border-line bg-surface-2" />
        <span className="absolute inset-1.5 rotate-12 rounded-2xl border border-brand/25 bg-brand/8" />
        <span className="relative flex size-13 items-center justify-center rounded-2xl border border-line-strong bg-raised text-brand-soft">
          <Icon className="size-6">{icon}</Icon>
        </span>
      </div>
      <h2 className="text-lg font-semibold text-ink wrap-anywhere">{title}</h2>
      {children && <div className="max-w-md text-sm leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
