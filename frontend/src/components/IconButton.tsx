import type { ReactNode } from 'react'
import Icon from './Icon'
import { GlassButton } from './liquid-glass'

// A button that only has an icon: the label is for screen readers and the tooltip.
// "plain" is for the tools of a row or a panel (copy, edit, close): glass on every small tool of a
// list is noise. "glass" is for the top bar of a screen, beside its other glass buttons.
export default function IconButton({
  label,
  disabled = false,
  variant = 'plain',
  size = 'md',
  tone = 'default',
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  variant?: 'plain' | 'glass'
  // sm: 28px, inside a dense row. md: 40px, beside a glass button.
  size?: 'sm' | 'md'
  // "danger": a destructive tool, red on hover.
  tone?: 'default' | 'danger'
  onClick?: () => void
  children: ReactNode
}) {
  if (variant === 'glass') {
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
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40 ${
        tone === 'danger' ? 'hover:text-red-300' : 'hover:text-ink'
      } ${size === 'sm' ? 'size-8' : 'size-10'}`}
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-[1.1rem]'}>{children}</Icon>
    </button>
  )
}
