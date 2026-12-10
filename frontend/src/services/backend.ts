import { useBackendStore } from '../stores/backend'

// fetch() for the backend: adds the URL and the token.
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, token } = useBackendStore.getState()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${url}${path}`, { ...init, headers })
  if (response.status === 401) throw new Error('unauthorized. Start the app again.')
  if (!response.ok) {
    // The backend explains what is wrong with a text ("The project folder does not exist.").
    const body = await response.json().catch(() => null)
    throw new Error(typeof body?.detail === 'string' ? body.detail : 'the backend is unavailable.')
  }
  // 204: nothing came back (a delete).
  if (response.status === 204) return undefined as T
  return response.json()
}

// Sends "body" as JSON.
export function apiJson<T>(
  path: string,
  method: 'POST' | 'PUT' | 'PATCH',
  body: unknown,
): Promise<T> {
  return api<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
