import { useEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

// A window on top of the screen. It is the native <dialog>, so that the focus stays inside it and
// Esc closes it. The content only exists while it is open, so that a form starts empty each time.
// While "pending" it cannot be closed.
export default function Modal({
  open,
  title,
  pending = false,
  wide = false,
  onClose,
  children,
}: {
  open: boolean
  title: string
  pending?: boolean
  // For a form with a lot of text.
  wide?: boolean
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // The browser focuses the first button ("Close"): the first field is where to type.
      dialog.querySelector<HTMLElement>('input, textarea')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      // Esc: the browser closes the dialog, unless we are busy.
      onCancel={(event) => pending && event.preventDefault()}
      onClose={onClose}
      // Click on the dark area around the dialog.
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onClose()
      }}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? 'max-w-2xl' : 'max-w-lg'} rounded-xl border border-brand/50 bg-surface p-6 text-white backdrop:bg-black/60`}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="modal-title" className="text-xl font-semibold">
          {title}
        </h2>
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
      {open && children}
    </dialog>
  )
}
