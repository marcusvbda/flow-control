import { useEffect, useRef } from 'react'
import Button from './Button'

// Asks the user to confirm before a destructive action. It is the native <dialog>, so that the
// focus stays inside it and Esc closes it. While "pending" it cannot be closed.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pendingLabel = 'Working...',
  pending = false,
  error,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  pendingLabel?: string
  pending?: boolean
  error?: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      // Esc: the browser closes the dialog, unless we are busy.
      onCancel={(event) => pending && event.preventDefault()}
      onClose={onCancel}
      // Click on the dark area around the dialog.
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-red-400/50 bg-surface p-6 text-white backdrop:bg-black/60"
    >
      <h2 id="confirm-title" className="text-xl font-semibold">
        {title}
      </h2>
      <p id="confirm-description" className="mt-2 leading-relaxed text-white/85">
        {description}
      </p>
      <p role="alert" className="mt-3 min-h-5 text-sm text-red-400">
        {error}
      </p>
      <div className="mt-3 flex justify-end gap-3">
        <Button
          variant="secondary"
          autoFocus
          onClick={onCancel}
          disabled={pending}
          className="px-5 py-2.5"
        >
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={pending} className="px-5 py-2.5">
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
