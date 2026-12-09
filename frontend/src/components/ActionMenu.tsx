import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon, { ellipsisShapes } from './Icon'

export interface MenuItem {
  label: string
  icon: ReactNode
  onSelect: () => void
  danger?: boolean
}

// A button with "..." that opens a short list of actions. The list is drawn on top of the page
// (outside the card that has the button), so that nothing cuts it or covers it.
export default function ActionMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null)
  const open = position !== null

  function toggle() {
    if (open) return setPosition(null)
    const box = trigger.current?.getBoundingClientRect()
    if (box) setPosition({ top: box.bottom + 4, right: window.innerWidth - box.right })
  }

  function close(returnFocus = false) {
    setPosition(null)
    if (returnFocus) trigger.current?.focus()
  }

  // Focus goes into the list, and it closes with a click outside, Escape, scroll or resize.
  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const closeOnClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (!menu.current?.contains(target) && !trigger.current?.contains(target)) setPosition(null)
    }
    const closeOnScrollOrResize = () => setPosition(null)
    document.addEventListener('mousedown', closeOnClickOutside)
    window.addEventListener('resize', closeOnScrollOrResize)
    window.addEventListener('scroll', closeOnScrollOrResize, true)
    return () => {
      document.removeEventListener('mousedown', closeOnClickOutside)
      window.removeEventListener('resize', closeOnScrollOrResize)
      window.removeEventListener('scroll', closeOnScrollOrResize, true)
    }
  }, [open])

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') return close(true)
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const entries = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const index = entries.indexOf(document.activeElement as HTMLElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    entries[(index + step + entries.length) % entries.length]?.focus()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/90 transition hover:bg-line focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Icon className="size-5">{ellipsisShapes}</Icon>
      </button>

      {position &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={label}
            onKeyDown={onKeyDown}
            style={{ top: position.top, right: position.right }}
            className="fixed z-40 min-w-44 rounded-lg border border-line bg-surface p-1 shadow-xl shadow-black/40"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  close()
                  item.onSelect()
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left transition hover:bg-line focus-visible:bg-line focus-visible:outline-none ${
                  item.danger ? 'text-red-400' : ''
                }`}
              >
                <Icon className="size-4">{item.icon}</Icon>
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
