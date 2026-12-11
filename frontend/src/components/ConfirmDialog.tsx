import { useId } from 'react'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from './liquid-glass/glass-dialog'

// Asks the user to confirm before an action; a destructive one (the default) is shown in red. It is an
// alert dialog, so that the focus starts on "Cancel". Only its buttons close it. While "pending" it
// cannot be closed.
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
  other,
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
  // A second way to say yes, offered beside the one that confirms.
  other?: { label: string; onClick: () => void }
  onConfirm: () => void
  onCancel: () => void
}) {
  // A screen can have more than one of these.
  const id = useId()

  return (
    // The buttons run their own "onClick" and the dialog stays open until the caller says "open: false".
    <GlassDialog alert open={open} dismissible={false} onOpenChange={() => {}}>
      <GlassDialogContent
        aria-describedby={`${id}description`}
        className={`${other ? 'w-[min(34rem,calc(100%-2rem))]!' : 'w-[min(26rem,calc(100%-2rem))]!'} rounded-[28px]! p-5! text-sm!`}
      >
        <GlassDialogTitle>{title}</GlassDialogTitle>
        <GlassDialogDescription id={`${id}description`}>{description}</GlassDialogDescription>
        {warning && (
          <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-sm leading-relaxed text-amber-300">
            {warning}
          </p>
        )}
        <p role="alert" className="-my-1 min-h-4 text-sm text-red-400">
          {error}
        </p>
        <GlassDialogFooter>
          <GlassDialogClose onClick={onCancel} disabled={pending}>
            Cancel
          </GlassDialogClose>
          {other && (
            <GlassDialogClose onClick={other.onClick} disabled={pending}>
              {other.label}
            </GlassDialogClose>
          )}
          <GlassDialogClose
            variant={tone === 'danger' ? 'destructive' : 'solid'}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending ? pendingLabel : confirmLabel}
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
