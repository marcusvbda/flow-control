import { invoke, isTauri } from '@tauri-apps/api/core'

export type Backend = { url: string; token: string | null }

// How to reach the backend and which token to send. Kept only in memory.
export async function loadBackend(): Promise<Backend> {
  if (!isTauri()) {
    // Browser (python dev.py): relative URL through the Vite proxy, and the
    // token that the launcher put in the URL fragment (#token=...).
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
    return { url: '', token }
  }

  // Desktop app: Tauri starts the backend and knows its port and token.
  const backend = await invoke<Backend>('backend_config')
  await waitUntilReady(backend.url)
  return backend
}

// The window opens before the bundled backend has finished starting.
async function waitUntilReady(url: string): Promise<void> {
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    try {
      if ((await fetch(`${url}/api/health`)).ok) return
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('the backend did not start.')
}
