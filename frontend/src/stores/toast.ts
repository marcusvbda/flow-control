import { create } from 'zustand'
import { toast } from '../components/liquid-glass/glass-toast'

interface Toast {
  title: string
  description?: string
  tone?: 'success' | 'error'
}

interface ToastStore {
  show: (toast: Toast, durationMs?: number) => void
}

// Messages that appear for a moment on top of any screen. The glass toaster (rendered once, in
// App) draws them, and they live outside the screens, so that a toast survives the change of
// screen that caused it (such as leaving the onboarding).
export const useToastStore = create<ToastStore>()(() => ({
  show: ({ title, description, tone = 'success' }, durationMs = 6000) => {
    // The kit's own icon and announcement for each type: an error interrupts, a success waits.
    toast[tone](title, { description, duration: durationMs })
  },
}))
