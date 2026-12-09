import Icon, {
  calendarShapes,
  externalLinkPath,
  pencilPath,
  terminalPath,
  trashPath,
} from '../../components/Icon'
import IconButton from '../../components/IconButton'
import ProviderIcon from '../../components/ProviderIcon'
import StatusBadge from '../../components/StatusBadge'
import AliasChip from './AliasChip'
import type { ProviderRow } from './mock'
import UsageBar from './UsageBar'

export default function ProviderRowView({
  provider,
  onDelete,
}: {
  provider: ProviderRow
  onDelete: () => void
}) {
  const expired = provider.renewalDays < 0

  return (
    <tr className="border-t border-line first:border-t-0">
      <td className="px-4 py-4">
        <span className="flex items-center gap-4">
          <ProviderIcon icon={provider.icon} className="size-10 shrink-0" />
          <span>
            <span className="block font-semibold">{provider.name}</span>
            <span className="block text-muted">{provider.vendor}</span>
          </span>
        </span>
      </td>
      <td className="px-4 py-4">
        <AliasChip alias={provider.alias} />
      </td>
      <td className="px-4 py-4">
        <StatusBadge ok={provider.online}>{provider.online ? 'Online' : 'Offline'}</StatusBadge>
      </td>
      <td className="px-4 py-4">
        {provider.usage ? (
          <UsageBar used={provider.usage.used} limit={provider.usage.limit} />
        ) : (
          <span className="text-muted">—</span>
        )}
      </td>
      <td className="px-4 py-4">
        <span className={`flex items-center gap-2.5 ${expired ? 'text-red-400' : ''}`}>
          <Icon className="size-5">{calendarShapes}</Icon>
          {expired ? 'Expired' : `in ${provider.renewalDays} days`}
        </span>
      </td>
      <td className="px-4 py-4">
        <span className="flex items-center gap-1">
          <IconButton label={`Test ${provider.name}`} bordered>
            <path d={terminalPath} />
          </IconButton>
          <IconButton label={`Open ${provider.name}`}>
            <path d={externalLinkPath} />
          </IconButton>
          <IconButton label={`Edit ${provider.name}`}>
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
