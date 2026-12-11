import { AnimatePresence, motion } from 'motion/react'
import { useToastStore } from '../stores/toast'
import Icon from './Icon'

// Shows the toasts. Rendered once, at the root of the app.
export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-6 bottom-[calc(var(--dock-height,0px)+1.5rem)] z-50 flex w-96 max-w-[calc(100vw-3rem)] flex-col gap-3"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 48 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`pointer-events-auto flex items-start gap-4 rounded-xl border bg-surface p-4 shadow-lg shadow-black/40 ${
              toast.tone === 'error' ? 'border-red-400/50' : 'border-brand/50'
            }`}
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                toast.tone === 'error' ? 'bg-red-400/15 text-red-400' : 'bg-brand/15 text-brand'
              }`}
            >
              <Icon className="size-5">
                <path d={toast.tone === 'error' ? 'M6 6l12 12M18 6 6 18' : 'm5 12 5 5 9-10'} />
              </Icon>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{toast.title}</p>
              {toast.description && <p className="mt-1 text-sm text-muted">{toast.description}</p>}
            </div>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => dismiss(toast.id)}
              className="shrink-0 cursor-pointer rounded p-1 text-muted transition hover:text-white focus-visible:outline-2 focus-visible:outline-brand"
            >
              <Icon className="size-4">
                <path d="M6 6l12 12M18 6 6 18" />
              </Icon>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
