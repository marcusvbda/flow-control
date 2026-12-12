import { useEffect, useId } from 'react'
import Icon, { searchShapes } from './Icon'
import { GlassInput } from './liquid-glass/glass-input'

// A search field of glass: its clear button pinches off the end as a droplet while there is text.
// It belongs in the top bar of a screen (clear glass, nothing scrolls under it); inside content
// pass material="tinted". With "shortcut", "/" anywhere on the screen puts the cursor in it, as in
// the editors and sites a developer already uses.
export default function SearchInput({
  value,
  onChange,
  placeholder,
  size = 'md',
  material = 'clear',
  shortcut = false,
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  size?: 'sm' | 'md' | 'lg'
  material?: 'clear' | 'tinted'
  shortcut?: boolean
  className?: string
}) {
  const id = useId()

  useEffect(() => {
    if (!shortcut) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      // Not while typing somewhere else, in a terminal or in a dialog.
      if (target?.closest('input, textarea, select, [contenteditable], .xterm, dialog')) return
      event.preventDefault()
      document.getElementById(id)?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shortcut, id])

  return (
    <GlassInput
      id={id}
      type="search"
      size={size}
      material={material}
      value={value}
      onValueChange={(next) => onChange(next)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && value) {
          event.preventDefault()
          onChange('')
        }
      }}
      placeholder={placeholder}
      aria-label={placeholder}
      clearLabel="Clear search"
      start={<Icon>{searchShapes}</Icon>}
      end={shortcut && !value ? <span className="kbd">/</span> : undefined}
      className={`${material === 'tinted' ? 'bg-well' : ''} ${className}`}
    />
  )
}
