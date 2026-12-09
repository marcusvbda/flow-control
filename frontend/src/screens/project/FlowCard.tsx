import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import Badge from '../../components/Badge'
import Icon, {
  checkSquareShapes,
  clockShapes,
  ellipsisShapes,
  folderPath,
  layersOutlineShapes,
  arrowRightPath,
} from '../../components/Icon'
import IconButton from '../../components/IconButton'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import ProgressBar from '../../components/ProgressBar'
import type { FlowData } from './mock'

export default function FlowCard({ projectId, flow }: { projectId: string; flow: FlowData }) {
  const navigate = useNavigate()
  const completed = flow.progress >= 100
  const name = `${flow.code} · ${flow.title}`

  return (
    <MotionItem
      className={`flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border p-4 ${
        completed ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-line bg-surface/60'
      }`}
    >
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-4">
        <IconTile>
          <path d={folderPath} />
        </IconTile>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{name}</h2>
          <p className="truncate">{flow.description}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Badge icon={layersOutlineShapes}>{flow.waves} waves</Badge>
            <Badge icon={checkSquareShapes}>{flow.tasks} tasks</Badge>
            <span className="inline-flex items-center gap-2 text-sm">
              <Icon className="size-4 text-white/90">{clockShapes}</Icon>
              Updated {flow.updated}
            </span>
          </div>
        </div>
      </div>

      <ProgressBar value={flow.progress} className="w-72" />

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => navigate(`/projects/${projectId}/flows/${flow.id}`)}
          className="px-5 py-2.5"
        >
          Open
          <Icon className="size-4">
            <path d={arrowRightPath} />
          </Icon>
        </Button>
        <IconButton label={`More options for ${name}`}>{ellipsisShapes}</IconButton>
      </div>
    </MotionItem>
  )
}
