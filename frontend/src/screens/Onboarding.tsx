import { useBackendStore } from '../stores/backend'

export default function Onboarding() {
  const token = useBackendStore((state) => state.token)

  return (
    <div>
      <h1>Onboarding</h1>
      Token: <code>{token ?? 'none'}</code>
    </div>
  )
}
