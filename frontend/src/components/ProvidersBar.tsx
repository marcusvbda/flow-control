import Icon, { chevronRightPath, terminalPath } from './Icon'
import ProviderIcon from './ProviderIcon'
import type { ProviderIconId } from './providerIcons'
import StatusDot from './StatusDot'

interface ProviderStatus {
  alias: string
  icon: ProviderIconId
  online: boolean
}

// Quick look at the AI providers and whether each one is available.
export default function ProvidersBar({ providers }: { providers: ProviderStatus[] }) {
  return (
    <section
      aria-label="AI Providers"
      className="flex max-w-full items-center gap-5 rounded-xl border border-line px-5 py-3"
    >
      <h2 className="flex shrink-0 items-center gap-3 font-semibold">
        <Icon className="size-6 text-brand">
          <path d={terminalPath} />
        </Icon>
        AI Providers
      </h2>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-line" />
      <ul className="scroll-minimal flex min-w-0 items-center gap-6 overflow-x-auto">
        {providers.map((provider) => (
          <li key={provider.alias} className="flex shrink-0 items-center gap-2.5">
            <ProviderIcon icon={provider.icon} className="size-6" />
            {provider.alias}
            <StatusDot ok={provider.online} label={provider.online ? 'Available' : 'Unavailable'} />
          </li>
        ))}
      </ul>
      <Icon className="size-5 shrink-0 text-muted">
        <path d={chevronRightPath} />
      </Icon>
    </section>
  )
}
