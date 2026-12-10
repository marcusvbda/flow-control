import { useEffect, useRef } from 'react'
import Button from './Button'

// Asks the user to confirm before an action; a destructive one (the default) is shown in red. It is the native <dialog>, so that the
// focus stays inside it and Esc closes it. While "pending" it cannot be closed.
export default function ConfirmDialog({
  open,
  title,
  description,
  warning,
  confirmLabel,
  tone = 'danger',
  pendingLabel = 'Working...',
  pending = false,
  error,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  description: string
  // Something to know before saying yes.
  warning?: string
  confirmLabel: string
  tone?: 'danger' | 'primary'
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
      className={`m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border ${tone === 'danger' ? 'border-red-400/50' : 'border-brand/50'} bg-surface p-6 text-white backdrop:bg-black/60`}
    >
      <h2 id="confirm-title" className="text-xl font-semibold">
        {title}
      </h2>
      <p id="confirm-description" className="mt-2 leading-relaxed text-white/85">
        {description}
      </p>
      {warning && (
        <p className="mt-3 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm leading-relaxed text-amber-200">
          {warning}
        </p>
      )}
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
        <Button variant={tone} onClick={onConfirm} disabled={pending} className="px-5 py-2.5">
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
