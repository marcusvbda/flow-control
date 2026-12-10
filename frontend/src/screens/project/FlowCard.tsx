import { useNavigate } from 'react-router'
import ActionMenu from '../../components/ActionMenu'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Icon, {
  arrowRightPath,
  checkSquareShapes,
  clockShapes,
  layersOutlineShapes,
  nodesShapes,
  pencilPath,
  trashPath,
} from '../../components/Icon'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import ProgressBar from '../../components/ProgressBar'
import type { Flow } from '../../services/flows'
import { timeAgo } from '../../services/time'
import { flowStats } from '../flow/progress'
import { summary } from './summary'

export default function FlowCard({
  projectId,
  flow,
  onEdit,
  onDelete,
}: {
  projectId: string
  flow: Flow
  onEdit: () => void
  onDelete: () => void
}) {
  const navigate = useNavigate()
  const stats = flowStats(flow.waves)

  return (
    <MotionItem
      className={`flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border p-4 ${
        stats.finished ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-line bg-surface/60'
      }`}
    >
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-4">
        <IconTile>{nodesShapes}</IconTile>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{flow.name}</h2>
          {flow.description.trim() && <p className="truncate">{summary(flow.description)}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Badge icon={layersOutlineShapes}>
              {stats.waves} {stats.waves === 1 ? 'wave' : 'waves'}
            </Badge>
            <Badge icon={checkSquareShapes}>{stats.completed} completed</Badge>
            <span className="inline-flex items-center gap-2 text-sm">
              <Icon className="size-4 text-white/90">{clockShapes}</Icon>
              Updated {timeAgo(flow.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      <ProgressBar value={stats.percent} className="w-72 max-w-full" />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => navigate(`/projects/${projectId}/flows/${encodeURIComponent(flow.id)}`)}
          className="px-5 py-2.5"
        >
          Open
          <Icon className="size-4">
            <path d={arrowRightPath} />
          </Icon>
        </Button>
        <ActionMenu
          label={`More options for ${flow.name}`}
          items={[
            { label: 'Edit', icon: <path d={pencilPath} />, onSelect: onEdit },
            { label: 'Delete', icon: <path d={trashPath} />, onSelect: onDelete, danger: true },
          ]}
        />
      </div>
    </MotionItem>
  )
}
