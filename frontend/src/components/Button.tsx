import type { ComponentProps } from 'react'
import { GlassButton, type GlassButtonSize } from './liquid-glass'

// Primary and danger are tinted glass (a flat colour, so that they are the loudest thing on the
// screen). Secondary and the outlined danger are clear glass, which bends what is behind them.
const variants = {
  primary: { material: 'tinted', className: 'bg-brand text-on-brand' },
  secondary: { material: 'clear', className: '' },
  // Destructive actions: outlined to be offered, solid to be confirmed. Clear glass sets its own
  // text colour from its tone (data-glass-tone), so the red has to be important to stay.
  dangerOutline: { material: 'clear', className: 'text-red-300!' },
  danger: { material: 'tinted', className: 'bg-red-500 text-white' },
} as const

// The height comes from "size" (the kit's), never from padding: a row of buttons stays one height.
export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: Omit<ComponentProps<typeof GlassButton>, 'material' | 'size'> & {
  variant?: keyof typeof variants
  size?: Extract<GlassButtonSize, 'sm' | 'md' | 'lg'>
}) {
  const { material, className: look } = variants[variant]
  return <GlassButton material={material} size={size} className={`${look} ${className}`} {...props} />
}
