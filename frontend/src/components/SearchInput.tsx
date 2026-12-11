import Icon, { searchShapes } from './Icon'
import { GlassInput } from './liquid-glass/glass-input'

// A search field of glass: its clear button pinches off the end as a droplet while there is text.
export default function SearchInput({
  value,
  onChange,
  placeholder,
  size = 'md',
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  return (
    <GlassInput
      type="search"
      size={size}
      value={value}
      onValueChange={(next) => onChange(next)}
      placeholder={placeholder}
      aria-label={placeholder}
      clearLabel="Clear search"
      start={<Icon>{searchShapes}</Icon>}
      className={className}
    />
  )
}
