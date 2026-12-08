import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Backend = { url: string; token: string | null }

declare global {
  interface Window {
    // Set by the desktop app before the page loads (src-tauri/src/lib.rs).
    __BACKEND__?: Backend
  }
}

function initialBackend(): Backend {
  if (window.__BACKEND__) return window.__BACKEND__

  // Browser (python dev.py): relative URL through the Vite proxy, and the
  // token that the launcher put in the URL fragment (#token=...).
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
  if (token) {
    // Remove it from the address bar and the history.
    const { pathname, search } = window.location
    window.history.replaceState(window.history.state, '', pathname + search)
  }
  return { url: '', token }
}

// How to reach the backend and which token to send. Filled at startup.
export const useBackendStore = create<Backend>()(
  persist(initialBackend, {
    name: 'flowcontrol-backend',
    // Survives a reload in the same tab, and is erased when the tab is closed.
    storage: createJSONStorage(() => sessionStorage),
    partialize: ({ token }) => ({ token }),
    // A token received now (new URL or desktop app) wins over the saved one.
    merge: (saved, current) => ({
      ...current,
      token: current.token ?? (saved as Partial<Backend> | undefined)?.token ?? null,
    }),
  }),
)

// persist only saves on changes: this saves the token received at startup.
useBackendStore.setState({})
