import type { ReactNode } from 'react'
import Pill from './Pill'

const tones = {
  // A provider stopped to ask, and goes on only when it is answered.
  urgent: 'urgent',
  // A run stopped with an error: it is the user who says what to do.
  error: 'danger',
  // Something to approve, which can wait.
  approval: 'warn',
} as const

// Something that waits for the user.
export default function PendingTag({
  tone = 'approval',
  icon,
  children,
}: {
  tone?: keyof typeof tones
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <Pill tone={tones[tone]} icon={icon}>
      {children}
    </Pill>
  )
}
