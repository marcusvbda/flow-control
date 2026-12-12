import { useId } from 'react'
import Icon, { warningShapes } from './Icon'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from './liquid-glass/glass-dialog'
import { PANE } from './Modal'

// The kit's main answer is Apple's blue; here it is the app's one accent, and a destruction the
// user chose is confirmed on red (DESIGN.md: one accent, status colours carry meaning).
const MAIN = {
  primary: 'bg-brand! text-on-brand! hover:brightness-110!',
  danger: 'bg-red-500! text-white! hover:brightness-110!',
}

// Asks the user to confirm before an action. It is an alert dialog, so that the focus starts on
// "Cancel". Only its buttons close it. While "pending" it cannot be closed.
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
        {...PANE}
        aria-describedby={`${id}description`}
        className={`${other ? 'w-[min(32rem,calc(100%-2rem))]!' : 'w-[min(25rem,calc(100%-2rem))]!'} rounded-[26px]! p-5! text-sm! text-ink`}
      >
        <GlassDialogTitle className="text-base! tracking-tight">{title}</GlassDialogTitle>
        <GlassDialogDescription
          id={`${id}description`}
          className="text-sm! leading-relaxed! opacity-100! text-ink-2"
        >
          {description}
        </GlassDialogDescription>
        {warning && (
          <p className="flex gap-2.5 rounded-xl bg-amber-400/10 px-3 py-2.5 text-sm leading-relaxed text-amber-200">
            <Icon className="mt-0.5 size-4 shrink-0 text-amber-300">{warningShapes}</Icon>
            {warning}
          </p>
        )}
        {error && (
          <p role="alert" className="-my-1 text-sm text-red-300">
            {error}
          </p>
        )}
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
            variant="solid"
            onClick={onConfirm}
            disabled={pending}
            className={MAIN[tone]}
          >
            {pending ? pendingLabel : confirmLabel}
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
