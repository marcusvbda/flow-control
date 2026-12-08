import { useQuery } from '@tanstack/react-query'
import { token } from './token'

// Empty in development, so requests go through the Vite proxy.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

async function fetchHello(): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/api/hello`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (response.status === 401) {
    throw new Error('unauthorized. Open the app again with python run.py.')
  }
  if (!response.ok) throw new Error('the backend is unavailable.')
  return response.json()
}

export default function App() {
  const { data, error } = useQuery({ queryKey: ['hello'], queryFn: fetchHello })

  return (
    <main>
      <h1>FlowControl</h1>
      {error ? (
        <p role="alert">Error: {error.message}</p>
      ) : (
        <p>{data?.message ?? 'Loading...'}</p>
      )}
      <p>
        Token: <code>{token ?? 'none (start the app with python run.py)'}</code>
      </p>
    </main>
  )
}
