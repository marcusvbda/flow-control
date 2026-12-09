import { useQueries, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon, {
  checkCirclePath,
  layersOutlineShapes,
  plusPath,
  playPath,
  sortPath,
  terminalPath,
} from '../components/Icon'
import PageShell from '../components/PageShell'
import PageHeader from '../components/PageHeader'
import ProviderIcon from '../components/ProviderIcon'
import StatCard from '../components/StatCard'
import { aliasCheckOptions, aliasStatus } from '../services/aliasCheck'
import { useBootstrap, type SavedProvider } from '../services/bootstrap'
import { useSaveProviders } from '../services/providers'
import { usageKey } from '../services/usage'
import { useToastStore } from '../stores/toast'
import EditProviderDialog from './providers/EditProviderDialog'
import ProviderRowView from './providers/ProviderRowView'

const headerClass = 'px-4 py-4 font-medium'

export default function Providers() {
  const queryClient = useQueryClient()
  const { data } = useBootstrap()
  const providers = data?.providers ?? []
  const [ascending, setAscending] = useState(true)
  const [editing, setEditing] = useState<SavedProvider | null>(null)
  const [deleting, setDeleting] = useState<SavedProvider | null>(null)
  const save = useSaveProviders()
  const showToast = useToastStore((state) => state.show)

  // Each alias is checked on its own (the same checks as the bar of the home screen), so the rows
  // show up at once and each status fills in when its check finishes.
  const checks = useQueries({
    queries: providers.map((provider) => aliasCheckOptions(provider.alias)),
  })
  const statuses = new Map(
    providers.map((provider, index) => [
      provider.id,
      aliasStatus(checks[index].data, checks[index].isFetching),
    ]),
  )

  const sorted = [...providers].sort((a, b) => a.name.localeCompare(b.name) * (ascending ? 1 : -1))

  const checking = [...statuses.values()].filter((status) => status === 'pending').length
  const online = [...statuses.values()].filter((status) => status === 'ok').length
  const workingPercent = providers.length ? Math.round((online / providers.length) * 100) : 0

  function confirmDelete() {
    if (!deleting) return
    save.mutate(
      providers.filter((provider) => provider.id !== deleting.id),
      {
        onSuccess: () => {
          showToast({ title: 'Provider deleted', description: `${deleting.name} was removed.` })
          setDeleting(null)
        },
      },
    )
  }

  return (
    <PageShell
      header={
        <PageHeader
          icon={<path d={terminalPath} />}
          title="AI Providers"
          subtitle="Manage your AI providers, aliases, usage and status."
        >
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              disabled={checking > 0 || providers.length === 0}
              onClick={() => {
                queryClient.refetchQueries({ queryKey: ['alias-check'] })
                queryClient.refetchQueries({ queryKey: usageKey })
              }}
              className="px-5 py-2.5"
            >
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
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={layersOutlineShapes}>
          <p className="text-lg font-semibold">
            {providers.length} {providers.length === 1 ? 'Provider' : 'Providers'}
          </p>
          <p className="mt-1">
            {checking > 0 ? (
              <span className="animate-pulse text-muted">Checking {checking}...</span>
            ) : (
              <>
                <span className="text-emerald-400">{online} online</span>
                <span className="text-muted"> · </span>
                <span className="text-red-400">{providers.length - online} offline</span>
              </>
            )}
          </p>
        </StatCard>

        <StatCard icon={<path d={checkCirclePath} className="text-emerald-400" />}>
          <p className="text-lg font-semibold">
            {checking > 0 ? (
              <span className="animate-pulse text-muted">—</span>
            ) : (
              `${workingPercent}%`
            )}
          </p>
          <p className="mt-1 text-muted">Aliases working</p>
        </StatCard>
      </section>

      {providers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-muted/40 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
            <ProviderIcon icon="generic" className="size-6" />
          </span>
          <p className="font-semibold">No providers yet</p>
        </div>
      ) : (
        <div className="scroll-minimal overflow-x-auto rounded-xl border border-line bg-surface/60">
          <table className="w-full min-w-2xl text-left">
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
                  Usage <span className="font-normal text-muted">(available)</span>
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
                  status={statuses.get(provider.id) ?? 'pending'}
                  onEdit={() => setEditing(provider)}
                  onDelete={() => setDeleting(provider)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditProviderDialog
        provider={editing}
        providers={providers}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? 'provider'}?`}
        description="The provider is removed from FlowControl. The alias itself stays in your terminal, only FlowControl stops using it."
        confirmLabel="Yes, delete"
        pendingLabel="Deleting..."
        pending={save.isPending}
        error={save.isError ? 'Could not delete the provider. Please try again.' : undefined}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleting(null)
          save.reset()
        }}
      />
    </PageShell>
  )
}
