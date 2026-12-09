import type { ReactNode } from 'react'
import Icon from './Icon'

// Button that only has an icon: the label is for screen readers and the tooltip.
export default function IconButton({
  label,
  bordered = false,
  onClick,
  children,
}: {
  label: string
  bordered?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/90 transition hover:bg-line focus-visible:outline-2 focus-visible:outline-brand ${
        bordered ? 'border border-muted/50' : ''
      }`}
    >
      <Icon className="size-5">{children}</Icon>
    </button>
  )
}
