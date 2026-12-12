import type { ReactNode } from 'react'
import Icon from './Icon'
import Spinner from './Spinner'

// The colour of a state, and only of a state (DESIGN.md: status colours carry meaning).
const tones = {
  // A fact with no state to report (3 waves, a date).
  neutral: 'bg-white/6 text-ink-2',
  // Work in motion (running, planning).
  brand: 'bg-brand/15 text-brand-soft',
  // Finished and accepted.
  done: 'bg-emerald-400/12 text-emerald-300',
  // Waits for the user, and can wait (a plan to approve).
  warn: 'bg-amber-400/12 text-amber-200',
  // Waits for the user now: a provider stopped to ask.
  urgent: 'bg-amber-300 text-canvas',
  // Failed.
  danger: 'bg-red-400/12 text-red-300',
}

export type PillTone = keyof typeof tones

// A small label of state. Rounded a little, not a capsule: it is read, not pressed.
export default function Pill({
  tone = 'neutral',
  icon,
  spinning = false,
  children,
  role,
}: {
  tone?: PillTone
  // The shapes of its icon.
  icon?: ReactNode
  // A turning circle instead of the icon: something is working.
  spinning?: boolean
  children: ReactNode
  role?: 'status'
}) {
  return (
    <span
      role={role}
      className={`inline-flex h-6 max-w-full shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {spinning ? (
        <Spinner className="size-3" />
      ) : (
        icon && <Icon className="size-3.5 shrink-0">{icon}</Icon>
      )}
      <span className="truncate">{children}</span>
    </span>
  )
}
