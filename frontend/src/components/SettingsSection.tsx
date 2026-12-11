import type { ReactNode } from 'react'
import IconTile from './IconTile'

// Card of the settings screen: icon, title (with a muted detail), description, an optional action
// on the right and the content below.
export default function SettingsSection({
  icon,
  title,
  detail,
  description,
  action,
  tone = 'default',
  children,
}: {
  icon: ReactNode
  title: string
  detail?: string
  description: string
  action?: ReactNode
  tone?: 'default' | 'danger'
  children: ReactNode
}) {
  return (
    <section
      className={`rounded-xl border p-5 ${
        tone === 'danger' ? 'border-red-400/40 bg-red-500/[0.07]' : 'border-line bg-surface/60'
      }`}
    >
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <IconTile tone={tone === 'danger' ? 'danger' : 'brand'}>{icon}</IconTile>
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-xl font-semibold wrap-break-word">
            {title}
            {detail && <span className="text-base font-medium"> ({detail})</span>}
          </h2>
          <p className="mt-1 text-white/90">{description}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}
