import { create } from 'zustand'

interface Toast {
  id: number
  title: string
  description?: string
  tone?: 'success' | 'error'
}

interface ToastStore {
  toasts: Toast[]
  show: (toast: Omit<Toast, 'id'>, durationMs?: number) => void
  dismiss: (id: number) => void
}

let nextId = 1

// Messages that appear for a moment on top of any screen. They live outside the screens, so that
// a toast survives the change of screen that caused it (such as leaving the onboarding).
export const useToastStore = create<ToastStore>()((set, get) => ({
  toasts: [],
  show: (toast, durationMs = 6000) => {
    const id = nextId++
    set({ toasts: [...get().toasts, { ...toast, id }] })
    setTimeout(() => get().dismiss(id), durationMs)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
}))
