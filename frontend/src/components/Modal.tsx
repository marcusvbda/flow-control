import { useEffect, useId, useRef, type ReactNode } from 'react'
import Icon from './Icon'

// A window on top of the screen. It is the native <dialog>, so that the focus stays inside it and
// Esc closes it. The content only exists while it is open, so that a form starts empty each time.
// While "pending" it cannot be closed.
export default function Modal({
  open,
  title,
  pending = false,
  wide = false,
  extraWide = false,
  fullscreen = false,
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
  // Buttons of the title bar, before "Close".
  actions?: ReactNode
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // The browser focuses the first button ("Close"): the first field is where to type, and
      // without one the window itself, so that nothing looks selected.
      const first = '[data-autofocus], input:not(:disabled), textarea'
      ;(dialog.querySelector<HTMLElement>(first) ?? dialog).focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      tabIndex={-1}
      // Esc: the browser closes the dialog, unless we are busy.
      onCancel={(event) => pending && event.preventDefault()}
      // React lets "close" bubble: a window opened on top of this one must not close it too.
      onClose={(event) => event.target === event.currentTarget && onClose()}
      // Click on the dark area around the dialog.
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onClose()
      }}
      // The window never scrolls: only what is under the title does, so there is one scrollbar.
      className={`flex-col overflow-hidden outline-none open:flex ${
        fullscreen
          ? 'm-0 h-dvh max-h-none w-full max-w-none p-4 sm:p-6'
          : `m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-xl border border-brand/50 p-6 ${extraWide ? 'max-w-4xl' : wide ? 'max-w-2xl' : 'max-w-lg'}`
      } bg-surface text-white backdrop:bg-black/60`}
    >
      <div className="flex shrink-0 items-center justify-between gap-4">
        <h2 id={titleId} className="min-w-0 text-xl font-semibold wrap-break-word">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={pending}
            className="cursor-pointer rounded p-1 text-muted transition hover:text-white focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon className="size-5">
              <path d="M6 6l12 12M18 6 6 18" />
            </Icon>
          </button>
        </div>
      </div>
      {/* "relative": what is positioned inside (such as the text for screen readers) stays inside.
          The padding leaves room for the focus ring of the fields. */}
      <div
        className={`relative -mx-1 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-1 pb-1 ${fullscreen ? 'flex-1' : ''}`}
      >
        {open && children}
      </div>
    </dialog>
  )
}
