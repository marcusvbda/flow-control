import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import ActionMenu from '../../components/ActionMenu'
import Icon, {
  arrowRightPath,
  clockShapes,
  folderPath,
  pencilPath,
  trashPath,
  warningShapes,
} from '../../components/Icon'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import PendingTag from '../../components/PendingTag'
import ProjectInfo from '../../components/ProjectInfo'
import type { SavedProject } from '../../services/bootstrap'
import type { Pending } from '../../services/projects'

export default function ProjectCard({
  project,
  workspaceDir,
  pending,
  onEdit,
  onDelete,
}: {
  project: SavedProject
  workspaceDir: string
  // What waits for the user in the project.
  pending?: Pending
  onEdit: () => void
  onDelete: () => void
}) {
  const navigate = useNavigate()
  const open = () => navigate(`/projects/${project.id}`)
  const { attention = 0, plans = 0, changes = 0, stopped = 0 } = pending ?? {}

  return (
    <MotionItem className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
        <IconTile>
          <path d={folderPath} />
        </IconTile>
        <div className="min-w-0 flex-1">
          <ProjectInfo project={project} workspaceDir={workspaceDir} />
          {attention + plans + changes + stopped > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {attention > 0 && (
                <PendingTag tone="urgent" icon={warningShapes}>
                  Needs your attention{attention > 1 && ` (${attention})`}
                </PendingTag>
              )}
              {stopped > 0 && (
                <PendingTag tone="error" icon={warningShapes}>
                  Stopped with an error{stopped > 1 && ` (${stopped})`}
                </PendingTag>
              )}
              {plans > 0 && (
                <PendingTag icon={warningShapes}>
                  {plans === 1 ? '1 plan' : `${plans} plans`} awaiting approval
                </PendingTag>
              )}
              {changes > 0 && (
                <PendingTag icon={clockShapes}>
                  {changes === 1 ? '1 flow' : `${changes} flows`} awaiting final approval
                </PendingTag>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={open} className="px-5 py-2">
          Open
          <Icon className="size-4">
            <path d={arrowRightPath} />
          </Icon>
        </Button>
        <ActionMenu
          label={`More options for ${project.name}`}
          items={[
            { label: 'Edit', icon: <path d={pencilPath} />, onSelect: onEdit },
            { label: 'Delete', icon: <path d={trashPath} />, onSelect: onDelete, danger: true },
          ]}
        />
      </div>
    </MotionItem>
  )
}
