import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ChangeRequest } from '../services/review'

export interface DraftChange extends ChangeRequest {
  id: string
}

interface ChangesState {
  // The change requests that were written and not yet sent, by flow.
  drafts: Record<string, DraftChange[]>
  set: (key: string, drafts: DraftChange[]) => void
}

// Kept while the tab is open, so that leaving the review does not lose what was written.
export const useChangesStore = create<ChangesState>()(
  persist(
    (set) => ({
      drafts: {},
      set: (key, drafts) => set((state) => ({ drafts: { ...state.drafts, [key]: drafts } })),
    }),
    { name: 'vibeflow-change-requests', storage: createJSONStorage(() => sessionStorage) },
  ),
)
