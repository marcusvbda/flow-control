import { useBackendStore } from '../stores/backend'

export default function Home() {
  const token = useBackendStore((state) => state.token)

  return (
    <>
      <h1>FlowControl</h1>
      <p>
        Token: <code>{token ?? 'none'}</code>
      </p>
    </>
  )
}
