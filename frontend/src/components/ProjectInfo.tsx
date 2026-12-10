import PathChip from './PathChip'

interface ProjectLike {
  id: string
  name: string
  path: string
  description: string
}

// Name, description and the two folders of a project: where it runs and where its flows are
// saved. Shared by the card of the list and the header of the project.
export default function ProjectInfo({
  project,
  workspaceDir,
  heading: Heading = 'h2',
  titleClassName = 'text-lg',
}: {
  project: ProjectLike
  workspaceDir: string
  heading?: 'h1' | 'h2'
  titleClassName?: string
}) {
  return (
    <div className="min-w-0 flex-1 basis-48">
      <Heading className={`truncate font-semibold ${titleClassName}`}>{project.name}</Heading>
      {project.description && <p className="truncate text-xs text-muted">{project.description}</p>}
      <dl className="mt-2 flex flex-col gap-1.5 text-sm">
        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <dt className="w-14 shrink-0 text-muted">Project</dt>
          <dd className="min-w-0">
            <PathChip path={project.path} label={`${project.name} project folder`} />
          </dd>
        </div>
        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <dt className="w-14 shrink-0 text-muted">Flows</dt>
          <dd className="min-w-0">
            <PathChip
              path={`${workspaceDir}/projects/${project.id}/flows`}
              label={`${project.name} flows folder`}
            />
          </dd>
        </div>
      </dl>
    </div>
  )
}
