import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import { providerIcons, type ProviderIconId } from '../../components/providerIcons'

// Field that chooses the icon of a provider: a button that opens a row of icons.
export default function IconPicker({
  value,
  onChange,
}: {
  value: ProviderIconId
  onChange: (icon: ProviderIconId) => void
}) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const current = providerIcons.find((icon) => icon.id === value)

  // Closes with a click outside or the Escape key.
  useEffect(() => {
    if (!open) return
    const closeOnClickOutside = (event: MouseEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeOnClickOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnClickOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        aria-label={`Icon: ${current?.label}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-muted/50 bg-canvas px-3 transition hover:border-muted focus-visible:outline-2 focus-visible:outline-brand"
      >
        <ProviderIcon icon={value} className="size-5" />
        <Icon className="size-4 text-muted">
          <path d="m6 9 6 6 6-6" />
        </Icon>
      </button>

      {open && (
        <div
          role="radiogroup"
          aria-label="Provider icon"
          className="absolute top-full left-0 z-10 mt-2 flex gap-1 rounded-lg border border-line bg-surface p-2 shadow-xl shadow-black/40"
        >
          {providerIcons.map((icon) => (
            <button
              key={icon.id}
              type="button"
              role="radio"
              aria-checked={icon.id === value}
              aria-label={icon.label}
              title={icon.label}
              onClick={() => {
                onChange(icon.id)
                setOpen(false)
              }}
              className={`flex size-10 cursor-pointer items-center justify-center rounded-md transition hover:bg-line focus-visible:outline-2 focus-visible:outline-brand ${
                icon.id === value ? 'bg-brand/20 ring-1 ring-brand' : ''
              }`}
            >
              <ProviderIcon icon={icon.id} className="size-5" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
