import { useQuery } from '@tanstack/react-query'
import { api } from '../services/backend'
import { useBackendStore } from '../stores/backend'

export default function Home() {
  const token = useBackendStore((state) => state.token)
  const hello = useQuery({
    queryKey: ['hello'],
    queryFn: () => api<{ message: string }>('/api/hello'),
  })

  return (
    <>
      <h1>FlowControl</h1>
      {hello.error ? (
        <p role="alert">Error: {hello.error.message}</p>
      ) : (
        <p>{hello.data?.message ?? 'Loading...'}</p>
      )}
      <p>
        Token: <code>{token ?? 'none'}</code>
      </p>
    </>
  )
}
