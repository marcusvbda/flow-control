import { pencilPath, terminalPath, trashPath } from '../../components/Icon'
import IconButton from '../../components/IconButton'
import ProviderIcon from '../../components/ProviderIcon'
import type { Status } from '../../components/StatusDot'
import StatusBadge from '../../components/StatusBadge'
import type { SavedProvider } from '../../services/bootstrap'
import { useOpenShell } from '../../services/shells'
import AliasChip from './AliasChip'
import UsageCell from './UsageCell'

const cell = 'lg:table-cell lg:px-4 lg:py-3.5 lg:align-middle'

export default function ProviderRowView({
  provider,
  status,
  onEdit,
  onDelete,
}: {
  provider: SavedProvider
  status: Status
  onEdit: () => void
  onDelete: () => void
}) {
  const openShell = useOpenShell()

  return (
    <tr className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line p-4 transition-colors first:border-t-0 hover:bg-white/2 lg:table-row lg:p-0">
      <td className={cell}>
        <span className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-raised">
            <ProviderIcon icon={provider.icon} className="size-5" />
          </span>
          <span className="min-w-0 font-semibold wrap-break-word text-ink">{provider.name}</span>
        </span>
      </td>
      <td className={cell}>
        <AliasChip alias={provider.alias} />
      </td>
      <td className={cell}>
        <StatusBadge status={status} />
      </td>
      <td className={`${cell} max-lg:basis-full`}>
        <UsageCell provider={provider} />
      </td>
      <td className={`${cell} lg:text-right`}>
        <span className="inline-flex items-center gap-0.5">
          <IconButton
            label={`Open a terminal with ${provider.alias}`}
            size="sm"
            disabled={openShell.isPending}
            onClick={() => openShell.mutate({ providerId: provider.id })}
          >
            <path d={terminalPath} />
          </IconButton>
          <IconButton label={`Edit ${provider.name}`} size="sm" onClick={onEdit}>
            <path d={pencilPath} />
          </IconButton>
          <IconButton label={`Delete ${provider.name}`} size="sm" tone="danger" onClick={onDelete}>
            <path d={trashPath} />
          </IconButton>
        </span>
      </td>
    </tr>
  )
}
