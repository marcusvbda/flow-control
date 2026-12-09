import { useState } from 'react'
import Button from '../components/Button'
import Icon, {
  barChartPath,
  checkCirclePath,
  calendarShapes,
  layersOutlineShapes,
  plusPath,
  playPath,
  sortPath,
  terminalPath,
} from '../components/Icon'
import ProgressFill from '../components/ProgressFill'
import PageShell from '../components/PageShell'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { formatTokens, providers as initialProviders } from './providers/mock'
import ProviderRowView from './providers/ProviderRowView'

const headerClass = 'px-4 py-4 font-medium'

export default function Providers() {
  const [providers, setProviders] = useState(initialProviders)
  const [ascending, setAscending] = useState(true)

  const sorted = [...providers].sort((a, b) => a.name.localeCompare(b.name) * (ascending ? 1 : -1))

  const online = providers.filter((provider) => provider.online).length
  const used = providers.reduce((sum, provider) => sum + (provider.usage?.used ?? 0), 0)
  const limit = providers.reduce((sum, provider) => sum + (provider.usage?.limit ?? 0), 0)
  const usedPercent = limit ? Math.round((used / limit) * 100) : 0
  const nextRenewal = Math.min(
    ...providers.map((provider) => provider.renewalDays).filter((days) => days >= 0),
  )
  const configured = providers.length
    ? Math.round((providers.filter((provider) => provider.alias).length / providers.length) * 100)
    : 0

  return (
    <PageShell
      header={
        <PageHeader
          icon={<path d={terminalPath} />}
          title="AI Providers"
          subtitle="Manage your AI providers, aliases, usage and status."
        >
          <div className="flex items-center gap-3">
            <Button variant="secondary" className="px-5 py-2.5">
              <Icon className="size-4">
                <path d={playPath} />
              </Icon>
              Test All
            </Button>
            <Button className="px-5 py-2.5">
              <Icon>
                <path d={plusPath} />
              </Icon>
              New Provider
            </Button>
          </div>
        </PageHeader>
      }
    >
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={layersOutlineShapes}>
          <p className="text-lg font-semibold">{providers.length} Providers</p>
          <p className="mt-1">
            <span className="text-emerald-400">{online} online</span>
            <span className="text-muted"> · </span>
            <span className="text-red-400">{providers.length - online} offline</span>
          </p>
        </StatCard>

        <StatCard icon={<path d={barChartPath} />}>
          <p className="text-lg font-semibold">
            {formatTokens(used)} <span className="font-normal">/ {formatTokens(limit)}</span>
          </p>
          <p className="text-sm">Total usage ({usedPercent}%)</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
            <ProgressFill percent={usedPercent} />
          </div>
        </StatCard>

        <StatCard icon={calendarShapes}>
          <p className="text-lg font-semibold">
            {Number.isFinite(nextRenewal) ? `${nextRenewal} days` : '—'}
          </p>
          <p className="mt-1 text-muted">Next renewal</p>
        </StatCard>

        <StatCard icon={<path d={checkCirclePath} className="text-emerald-400" />}>
          <p className="text-lg font-semibold">{configured}%</p>
          <p className="mt-1 text-muted">Aliases configured</p>
        </StatCard>
      </section>

      <div className="scroll-minimal overflow-x-auto rounded-xl border border-line bg-surface/60">
        <table className="w-full min-w-3xl text-left">
          <thead>
            <tr className="border-b border-line text-white/90">
              <th
                scope="col"
                className={headerClass}
                aria-sort={ascending ? 'ascending' : 'descending'}
              >
                <button
                  type="button"
                  onClick={() => setAscending(!ascending)}
                  className="flex cursor-pointer items-center gap-2 font-medium focus-visible:outline-2 focus-visible:outline-brand"
                >
                  Provider
                  <Icon className="size-3.5 text-muted">
                    <path d={sortPath} />
                  </Icon>
                </button>
              </th>
              <th scope="col" className={headerClass}>
                Alias <span className="font-normal text-muted">(command)</span>
              </th>
              <th scope="col" className={headerClass}>
                Status
              </th>
              <th scope="col" className={headerClass}>
                Usage
              </th>
              <th scope="col" className={headerClass}>
                Renewal
              </th>
              <th scope="col" className={headerClass}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((provider) => (
              <ProviderRowView
                key={provider.id}
                provider={provider}
                onDelete={() => setProviders(providers.filter((item) => item.id !== provider.id))}
              />
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  )
}
