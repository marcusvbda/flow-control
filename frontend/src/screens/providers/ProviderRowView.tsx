import Icon, { pencilPath, terminalPath, trashPath } from '../../components/Icon'
import IconButton from '../../components/IconButton'
import ProviderIcon from '../../components/ProviderIcon'
import type { Status } from '../../components/StatusDot'
import StatusBadge from '../../components/StatusBadge'
import type { SavedProvider } from '../../services/bootstrap'
import { useOpenTerminal } from '../../services/providers'
import AliasChip from './AliasChip'
import UsageCell from './UsageCell'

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
  const openTerminal = useOpenTerminal()

  return (
    <tr className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line p-4 first:border-t-0 lg:table-row lg:p-0">
      <td className="lg:table-cell lg:px-4 lg:py-4">
        <span className="flex items-center gap-4">
          <ProviderIcon icon={provider.icon} className="size-10 shrink-0" />
          <span className="min-w-0 font-semibold wrap-break-word">{provider.name}</span>
        </span>
      </td>
      <td className="lg:table-cell lg:px-4 lg:py-4">
        <AliasChip alias={provider.alias} />
      </td>
      <td className="lg:table-cell lg:px-4 lg:py-4">
        <StatusBadge status={status} />
      </td>
      <td className="lg:table-cell lg:px-4 lg:py-4">
        <UsageCell provider={provider} />
      </td>
      <td className="lg:table-cell lg:px-4 lg:py-4">
        <span className="flex items-center gap-1">
          <IconButton
            label={`Open terminal with ${provider.alias}`}
            bordered
            disabled={openTerminal.isPending}
            onClick={() => openTerminal.mutate(provider.id)}
          >
            <path d={terminalPath} />
          </IconButton>
          <IconButton label={`Edit ${provider.name}`} onClick={onEdit}>
            <path d={pencilPath} />
          </IconButton>
          <IconButton label={`Delete ${provider.name}`} onClick={onDelete}>
            <path d={trashPath} />
          </IconButton>
        </span>
      </td>
    </tr>
  )
}
