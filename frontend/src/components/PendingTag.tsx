import type { ReactNode } from 'react'
import Icon from './Icon'

const tones = {
  // A provider stopped to ask, and goes on only when it is answered.
  urgent: 'border-amber-300 bg-amber-300 text-canvas',
  // A run stopped with an error: it is the user who says what to do.
  error: 'border-red-400/60 bg-red-400/10 text-red-300',
  // Something to approve, which can wait.
  approval: 'border-amber-400/50 bg-amber-400/10 text-amber-300',
}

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
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${tones[tone]}`}
    >
      <Icon className="size-4">{icon}</Icon>
      {children}
    </span>
  )
}
