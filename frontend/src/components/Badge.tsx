import type { ReactNode } from 'react'
import Pill from './Pill'

// A small fact with an icon, such as "3 waves".
export default function Badge({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Pill tone="neutral" icon={icon}>
      {children}
    </Pill>
  )
}
