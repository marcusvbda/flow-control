import { create } from 'zustand'

// The panel of the terminals that the user opened: which tab is shown and whether it is minimized.
// Like the terminals themselves, it is not saved.
interface ShellDock {
  activeId: string | null
  collapsed: boolean
  // Goes up when the keyboard has to go to the terminal that is shown.
  focusRequest: number
  // Shows a tab, with the panel open. "focus" sends the keyboard to its terminal.
  show: (id: string, focus?: boolean) => void
  setCollapsed: (collapsed: boolean) => void
}

export const useShellDock = create<ShellDock>()((set) => ({
  activeId: null,
  collapsed: false,
  focusRequest: 0,
  show: (activeId, focus = true) =>
    set(({ focusRequest }) => ({
      activeId,
      collapsed: false,
      focusRequest: focus ? focusRequest + 1 : 0,
    })),
  setCollapsed: (collapsed) => set({ collapsed, focusRequest: 0 }),
}))
