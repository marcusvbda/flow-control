import type { ReactNode } from 'react'
import Icon from './Icon'

const tones = {
  neutral: 'bg-white/5 text-brand',
  brand: 'bg-brand/15 text-brand',
  danger: 'bg-red-400/15 text-red-400',
}

// Square with an icon, to the left of the title of a card or of a screen.
export default function IconTile({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: keyof typeof tones
}) {
  return (
    <span className={`flex size-16 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
      <Icon className="size-8">{children}</Icon>
    </span>
  )
}
