import { Link } from 'react-router'
import ProviderIcon from './ProviderIcon'
import StatusDot, { type Status } from './StatusDot'
import { aliasStatus, useAliasCheck } from '../services/aliasCheck'
import { useBootstrap, type SavedProvider } from '../services/bootstrap'

const labels: Record<Status, string> = {
  ok: 'Available',
  error: 'Unavailable',
  pending: 'Checking',
}

// One provider. It shows up right away and its dot gets the color when the check finishes.
function ProviderItem({ provider }: { provider: SavedProvider }) {
  const { data: works, isFetching } = useAliasCheck(provider.alias)
  const status = aliasStatus(works, isFetching)

  return (
    <li>
      <Link
        to="/providers"
        title={`${provider.name}: ${labels[status].toLowerCase()} (${provider.alias})`}
        className="flex h-8 items-center justify-center gap-2.5 rounded-lg text-sm text-ink-2 transition-colors hover:bg-white/4 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand sm:justify-start sm:px-2.5"
      >
        <span className="relative shrink-0">
          <ProviderIcon icon={provider.icon} className="size-4" />
          {/* On the narrow bar the dot sits on the icon: there is no room for the name. */}
          <span className="absolute -right-1 -bottom-1 sm:hidden">
            <StatusDot status={status} label={labels[status]} size="sm" />
          </span>
        </span>
        <span className="hidden min-w-0 flex-1 truncate sm:block">{provider.name}</span>
        <span className="hidden sm:inline-flex">
          <StatusDot status={status} label={labels[status]} />
        </span>
      </Link>
    </li>
  )
}

// The registered AI providers, and whether the terminal can run each one of them: at the bottom
// of the sidebar, in view on every screen, because nothing runs without them.
export default function ProvidersBar() {
  const { data } = useBootstrap()
  const providers = data?.providers ?? []
  if (providers.length === 0) return null

  return (
    <section aria-label="AI Providers" className="flex flex-col gap-0.5">
      <h2 className="hidden px-2.5 pb-1 text-xs font-medium text-muted sm:block">Providers</h2>
      <ul className="flex flex-col gap-0.5">
        {providers.map((provider) => (
          <ProviderItem key={provider.id} provider={provider} />
        ))}
      </ul>
    </section>
  )
}
