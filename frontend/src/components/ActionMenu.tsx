import type { ReactNode } from 'react'
import Icon, { ellipsisShapes } from './Icon'
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
} from './liquid-glass/glass-menu'

export interface MenuItem {
  label: string
  icon: ReactNode
  onSelect: () => void
  danger?: boolean
}

// A button with "..." that opens a short list of actions: the glass of the button grows into the
// menu. The list is drawn on top of the page (outside the card that has the button), so that
// nothing cuts it or covers it. The keyboard, the focus and Escape are the kit's.
export default function ActionMenu({
  label,
  items,
  size = 'sm',
}: {
  label: string
  items: MenuItem[]
  // sm: 32px, a tool of a row. md: 40px, beside the glass buttons of a top bar.
  size?: 'sm' | 'md'
}) {
  return (
    <GlassMenu>
      {/* The kit's trigger is 48 px; a row's tools are 32 and a top bar's buttons 40. */}
      <GlassMenuTrigger
        aria-label={label}
        title={label}
        className={size === 'sm' ? 'h-8! w-8 px-0!' : 'h-10! w-10 px-0!'}
      >
        <Icon>{ellipsisShapes}</Icon>
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        {items.map((item) => (
          <GlassMenuItem key={item.label} destructive={item.danger} onSelect={item.onSelect}>
            <Icon className="size-4">{item.icon}</Icon>
            {item.label}
          </GlassMenuItem>
        ))}
      </GlassMenuContent>
    </GlassMenu>
  )
}
