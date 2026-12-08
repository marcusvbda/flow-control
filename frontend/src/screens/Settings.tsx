import { useBackendStore } from '../stores/backend'

export default function Settings() {
  const token = useBackendStore((state) => state.token)

  return (
    <div>
      <p>
        <h1>Configurações</h1>
        <p>
          Token: <code>{token ?? 'none'}</code>
        </p>
      </p>
    </div>
  )
}
