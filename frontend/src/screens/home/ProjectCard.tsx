import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import Icon, { arrowRightPath, ellipsisShapes, folderPath } from '../../components/Icon'
import IconButton from '../../components/IconButton'
import IconTile from '../../components/IconTile'
import { MotionItem } from '../../components/motion'
import ProjectInfo from '../../components/ProjectInfo'
import type { ProjectData } from './mock'

export default function ProjectCard({
  project,
  workspaceDir,
}: {
  project: ProjectData
  workspaceDir: string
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

      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={open} className="px-5 py-2">
          Open
          <Icon className="size-4">
            <path d={arrowRightPath} />
          </Icon>
        </Button>
        <IconButton label={`More options for ${project.name}`}>{ellipsisShapes}</IconButton>
      </div>
    </MotionItem>
  )
}
