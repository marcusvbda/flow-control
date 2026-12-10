import { useNavigate } from 'react-router'
import ActionMenu from '../../components/ActionMenu'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Icon, {
  arrowRightPath,
  checkCirclePath,
  checkSquareShapes,
  circleShapes,
  clockShapes,
  layersOutlineShapes,
  nodesShapes,
  pencilPath,
  trashPath,
  warningShapes,
} from '../../components/Icon'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import ProgressBar from '../../components/ProgressBar'
import type { Flow } from '../../services/flows'
import { timeAgo } from '../../services/time'
import { flowStats } from '../flow/progress'
import { summary } from './summary'

// Where the flow is: waiting for its plan to be approved, to run, or for its code to be reviewed.
function PlanStatus({ flow }: { flow: Flow }) {
  const approved = 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
  const waiting = 'border-amber-400/50 bg-amber-400/10 text-amber-300'
  const [label, className, shapes] = flow.approved
    ? ['Changes approved', approved, <path d={checkCirclePath} />]
    : flowStats(flow.waves).finished
      ? ['Awaiting review', waiting, clockShapes]
      : flow.waves.length === 0
        ? ['No plan yet', 'border-muted/40 bg-canvas/60 text-white/85', circleShapes]
        : flow.planApproved
          ? ['Plan approved', approved, <path d={checkCirclePath} />]
          : ['Needs approval', waiting, warningShapes]

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${className}`}
    >
      <Icon className="size-4">{shapes}</Icon>
      {label}
    </span>
  )
}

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
        flow.approved ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-line bg-surface/60'
      }`}
    >
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-4">
        {/* On a narrow screen the room goes to the text. */}
        <div className="hidden sm:block">
          <IconTile>{nodesShapes}</IconTile>
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{flow.name}</h2>
          {flow.description.trim() && <p className="truncate">{summary(flow.description)}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <PlanStatus flow={flow} />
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
          className="px-5 py-2.5 max-sm:px-3"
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
