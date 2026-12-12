import type { ComponentProps } from 'react'
import { GlassButton, type GlassButtonSize } from './liquid-glass'

// Where each look belongs is in DESIGN.md ("Liquid glass: where and why").
const variants = {
  // The one main action of a screen: teal tinted glass, the loudest thing on it.
  primary: { material: 'tinted', className: 'bg-brand text-on-brand' },
  // Every other action inside the content: graphite tinted glass. It swells and presses like the
  // rest of the kit, but takes no picture of the page, so a list of them scrolls smoothly.
  secondary: { material: 'tinted', className: 'bg-[#23272d] text-ink' },
  // Clear glass, for the fixed chrome only (the top bar of a screen): it bends the light of the
  // page behind it, and nothing scrolls under it.
  glass: { material: 'clear', className: '' },
  // Something waits for the user behind this button (a provider stopped to ask): amber, the colour
  // of everything that waits.
  attention: { material: 'tinted', className: 'bg-amber-400 text-canvas' },
  // Destructive actions: offered in red words, confirmed on red.
  dangerOutline: { material: 'tinted', className: 'bg-[#2a1c1e] text-red-300' },
  danger: { material: 'tinted', className: 'bg-red-500 text-white' },
} as const

export type ButtonVariant = keyof typeof variants

// The height comes from "size" (the kit's), never from padding: a row of buttons stays one height.
export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: Omit<ComponentProps<typeof GlassButton>, 'material' | 'size'> & {
  variant?: ButtonVariant
  size?: Extract<GlassButtonSize, 'sm' | 'md' | 'lg'>
}) {
  const { material, className: look } = variants[variant]
  return (
    <GlassButton material={material} size={size} className={`${look} ${className}`} {...props} />
  )
}
