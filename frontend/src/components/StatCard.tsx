import type { ReactNode } from 'react'
import Icon from './Icon'

// Summary number of a screen: icon on the left, the content (any markup) on the right.
export default function StatCard({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-5 rounded-xl border border-line bg-surface/60 p-5">
      <Icon className="size-10 shrink-0 text-brand">{icon}</Icon>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
