import { skipToken, useQuery } from '@tanstack/react-query'
import { loadBackend, type Backend } from './backend'

async function fetchHello({ url, token }: Backend): Promise<{ message: string }> {
  const response = await fetch(`${url}/api/hello`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (response.status === 401) throw new Error('unauthorized. Start the app again.')
  if (!response.ok) throw new Error('the backend is unavailable.')
  return response.json()
}

export default function App() {
  const backend = useQuery({ queryKey: ['backend'], queryFn: loadBackend, staleTime: Infinity })
  const connection = backend.data
  const hello = useQuery({
    queryKey: ['hello'],
    queryFn: connection ? () => fetchHello(connection) : skipToken,
  })
  const error = backend.error ?? hello.error

  return (
    <main>
      <h1>FlowControl</h1>
      {error ? (
        <p role="alert">Error: {error.message}</p>
      ) : (
        <p>{hello.data?.message ?? 'Loading...'}</p>
      )}
      <p>
        Token: <code>{connection ? (connection.token ?? 'none') : '...'}</code>
      </p>
    </main>
  )
}
