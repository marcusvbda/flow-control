import type { ReactNode } from 'react'
import Icon from './Icon'
import { GlassButton } from './liquid-glass'

// Button that only has an icon: the label is for screen readers and the tooltip. The kit draws
// the icon at its own size, so the Icon here only brings the shapes.
export default function IconButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string
  // Kept for the callers: every glass button already has an edge.
  bordered?: boolean
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <GlassButton
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="w-10 px-0!"
      icon={<Icon>{children}</Icon>}
    />
  )
}
