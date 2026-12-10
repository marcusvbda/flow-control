import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import ActionMenu from '../../components/ActionMenu'
import Icon, { arrowRightPath, folderPath, pencilPath, trashPath } from '../../components/Icon'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import ProjectInfo from '../../components/ProjectInfo'
import type { SavedProject } from '../../services/bootstrap'

export default function ProjectCard({
  project,
  workspaceDir,
  onEdit,
  onDelete,
}: {
  project: SavedProject
  workspaceDir: string
  onEdit: () => void
  onDelete: () => void
}) {
  const navigate = useNavigate()
  const open = () => navigate(`/projects/${project.id}`)

  return (
    <MotionItem className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-line bg-surface/60 p-4">
      <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
        <IconTile>
          <path d={folderPath} />
        </IconTile>
        <ProjectInfo project={project} workspaceDir={workspaceDir} />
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
