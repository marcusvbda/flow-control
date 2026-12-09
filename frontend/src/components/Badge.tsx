import type { ReactNode } from 'react'
import Icon from './Icon'

// Small piece of information with an icon, such as "3 waves".
export default function Badge({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-line bg-canvas/60 px-2.5 py-1 text-sm">
      <Icon className="size-4 text-white/90">{icon}</Icon>
      {children}
    </span>
  )
}
