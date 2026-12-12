import type { ComponentProps } from 'react'
import { GlassInput } from './liquid-glass/glass-input'

// A text field of the app: the kit's glass input in tinted glass, inset in the darkest graphite.
// Clear glass bends the page behind it, and inside a dialog that page is the screen behind the
// dialog (its pane is skipped by the glass), whose text then showed through the field.
// No clear button by default: in a form its droplet hung beside the field as a black circle, and
// clearing a name is select-all and type. Search fields keep it (SearchInput).
export default function TextField({
  className = '',
  clearable = false,
  ...props
}: Omit<ComponentProps<typeof GlassInput>, 'material'>) {
  return (
    <GlassInput
      material="tinted"
      clearable={clearable}
      className={`bg-well ${className}`}
      {...props}
    />
  )
}
