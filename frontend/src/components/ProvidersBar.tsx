import ProviderIcon from './ProviderIcon'
import StatusDot, { type Status } from './StatusDot'
import { useAliasCheck } from '../services/aliasCheck'
import { useBootstrap, type SavedProvider } from '../services/bootstrap'

const labels: Record<Status, string> = {
  ok: 'Available',
  error: 'Unavailable',
  pending: 'Checking',
}

// One provider. It shows up right away and its dot gets the color when the check finishes.
function ProviderItem({ provider }: { provider: SavedProvider }) {
  const { data: works, isPending } = useAliasCheck(provider.alias)
  const status: Status = isPending ? 'pending' : works ? 'ok' : 'error'

  return (
    <li className="flex shrink-0 items-center gap-2.5">
      <ProviderIcon icon={provider.icon} className="size-6" />
      {provider.name}
      <StatusDot status={status} label={labels[status]} />
    </li>
  )
}

// The registered AI providers, and whether the terminal can run each one of them.
export default function ProvidersBar() {
  const { data } = useBootstrap()
  const providers = data?.providers ?? []
  if (providers.length === 0) return null

  return (
    <section
      aria-label="AI Providers"
      className="flex max-w-full items-center rounded-xl border border-line px-5 py-3"
    >
      <ul className="scroll-minimal flex min-w-0 items-center gap-6 overflow-x-auto">
        {providers.map((provider) => (
          <ProviderItem key={provider.id} provider={provider} />
        ))}
      </ul>
    </section>
  )
}
