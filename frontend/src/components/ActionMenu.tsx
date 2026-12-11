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
export default function ActionMenu({ label, items }: { label: string; items: MenuItem[] }) {
  return (
    <GlassMenu>
      {/* "h-10!": the kit's trigger is 48 px, and every other icon button of the app is this one. */}
      <GlassMenuTrigger aria-label={label} title={label} className="h-10! w-10 px-0!">
        <Icon>{ellipsisShapes}</Icon>
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        {items.map((item) => (
          <GlassMenuItem
            key={item.label}
            destructive={item.danger}
            onSelect={item.onSelect}
          >
            <Icon className="size-4">{item.icon}</Icon>
            {item.label}
          </GlassMenuItem>
        ))}
      </GlassMenuContent>
    </GlassMenu>
  )
}
