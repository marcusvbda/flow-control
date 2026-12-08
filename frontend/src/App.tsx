import { useEffect, useState } from 'react'

// Empty in development, so requests go through the Vite proxy.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export default function App() {
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/hello`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<{ message: string }>
      })
      .then((data) => setMessage(data.message))
      .catch(() => setError(true))
  }, [])

  return (
    <main>
      <h1>FlowControl</h1>
      {error ? (
        <p role="alert">Error: the backend is unavailable.</p>
      ) : (
        <p>{message ?? 'Loading...'}</p>
      )}
    </main>
  )
}
