import { useEffect, useRef, useState, type ReactNode } from 'react'
import IconButton from './IconButton'
import { GlassDialog, GlassDialogContent, GlassDialogTitle } from './liquid-glass/glass-dialog'

// What gets the focus when it opens: the first field is where to type.
const FIRST_FIELD = '[data-autofocus], input:not(:disabled), textarea'

// The pane's glass, made to be read on: almost opaque, deeply frosted, over a darker page. With
// the kit's defaults (a light veil) the text of the page showed through the text of the window.
export const PANE = { tint: 0.92, blur: 28, dim: 0.6 } as const

// A window on top of the screen: a pane of glass that rises over the page, which dims and waits.
// Only its buttons close it, so that nothing is lost by accident (not Esc, and not a click
// outside). A window that is only read ("closeOnEscape": a plan, a task) also closes with Esc,
// as there is nothing in it to lose. The content only exists while it is open, so that a form
// starts empty each time. While "pending" it cannot be closed.
export default function Modal({
  open,
  title,
  pending = false,
  wide = false,
  extraWide = false,
  fullscreen = false,
  closeOnEscape = false,
  actions,
  onClose,
  children,
}: {
  open: boolean
  title: string
  pending?: boolean
  // For a form with a lot of text.
  wide?: boolean
  // For a long text that is only read.
  extraWide?: boolean
  // Takes the whole window, whatever its width.
  fullscreen?: boolean
  // Esc closes it too: only for a window with nothing to fill in.
  closeOnEscape?: boolean
  // Buttons of the title bar, before "Close".
  actions?: ReactNode
  onClose: () => void
  children: ReactNode
}) {
  const body = useRef<HTMLDivElement>(null)
  // Whether the content is taller than the window. Measured from the content itself: the glass of
  // the buttons draws its glow past their edge, and the browser counts that as overflow, which
  // showed a scrollbar on forms that fit.
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const box = body.current
    if (!open || !box) return
    const measure = () => {
      const bottom = Math.max(
        0,
        ...[...box.children].map((child) => {
          const element = child as HTMLElement
          return element.offsetTop + element.offsetHeight
        }),
      )
      setScrolls(bottom > box.clientHeight + 1)
    }
    const sizes = new ResizeObserver(measure)
    sizes.observe(box)
    for (const child of box.children) sizes.observe(child)
    const changes = new MutationObserver(() => {
      for (const child of box.children) sizes.observe(child)
      measure()
    })
    changes.observe(box, { childList: true })
    measure()
    return () => {
      sizes.disconnect()
      changes.disconnect()
    }
  }, [open])

  useEffect(() => {
    if (!open || !closeOnEscape || pending) return
    const onKey = (event: KeyboardEvent) => {
      // Only when the focus is in this window, and no list or menu of it is open: Esc closes
      // that list, or a question asked over this window, and not this. (The kit marks every Esc
      // in a dialog as handled, so "defaultPrevented" cannot tell.)
      const pane = body.current?.closest('[role="dialog"]')
      if (event.key !== 'Escape' || !pane) return
      if (!(event.target instanceof Node) || !pane.contains(event.target)) return
      const lists = document.querySelectorAll('[role="listbox"], [role="menu"]')
      if ([...lists].some((list) => list.getClientRects().length > 0)) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, closeOnEscape, pending, onClose])

  // The glass of the buttons is drawn over the page at the spot it measured. Going to or from full
  // screen moves them without the kit noticing (their size is the same), which leaves a ghost of
  // the button where it was. A resize makes the kit measure again, once the pane has settled.
  useEffect(() => {
    const ask = () => window.dispatchEvent(new Event('resize'))
    const frame = requestAnimationFrame(ask)
    const later = setTimeout(ask, 250)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(later)
    }
  }, [fullscreen])

  // "!": the kit gives the pane a width and corners of its own, and these are the ones to use.
  const size = fullscreen
    ? 'h-[calc(100dvh-2rem)]! w-[calc(100%-2rem)]!'
    : extraWide
      ? 'w-[min(56rem,calc(100%-2rem))]!'
      : wide
        ? 'w-[min(42rem,calc(100%-2rem))]!'
        : 'w-[min(32rem,calc(100%-2rem))]!'

  return (
    // The pane never asks to be closed: the buttons below call "onClose" themselves.
    <GlassDialog open={open} dismissible={false} onOpenChange={() => {}}>
      <GlassDialogContent
        {...PANE}
        initialFocus={() => body.current?.querySelector<HTMLElement>(FIRST_FIELD)}
        className={`${size} gap-4! rounded-[26px]! p-5! text-sm! text-ink`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4">
          <GlassDialogTitle className="min-w-0 text-lg! font-semibold! tracking-tight wrap-break-word">
            {title}
          </GlassDialogTitle>
          <div className="-mr-1.5 flex shrink-0 items-center gap-1">
            {actions}
            <IconButton label="Close" onClick={onClose} disabled={pending}>
              <path d="M6 6l12 12M18 6 6 18" />
            </IconButton>
          </div>
        </div>
        {/* "relative": what is positioned inside (such as the text for screen readers) stays inside.
            The padding leaves room for the focus ring and the glass rim of the fields, and
            "overflow-x-hidden" keeps the glow they draw past their edge from adding a sideways
            scrollbar. The pane is never a scroll box (the glass is drawn past its edge), so this
            is the one that scrolls. */}
        <div
          ref={body}
          className={`scroll-minimal relative -mx-2 -mb-2 flex min-h-0 flex-col overflow-x-hidden overscroll-contain px-2 pb-3 ${scrolls ? 'overflow-y-auto' : 'overflow-y-hidden'} ${fullscreen ? 'flex-1' : ''}`}
        >
          {open && children}
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}
