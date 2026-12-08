import { useBackendStore } from '../stores/backend'

// fetch() for the backend: adds the URL and the token.
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, token } = useBackendStore.getState()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${url}${path}`, { ...init, headers })
  if (response.status === 401) throw new Error('unauthorized. Start the app again.')
  if (!response.ok) throw new Error('the backend is unavailable.')
  return response.json()
}
