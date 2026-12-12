import { create } from 'zustand'

// Whether the command palette (⌘K / Ctrl+K) is open. The sidebar opens it too.
interface Palette {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

export const useCommandPalette = create<Palette>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
}))
