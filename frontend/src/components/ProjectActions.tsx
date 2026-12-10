import { useOpenProjectTerminal } from '../services/projects'
import Button from './Button'
import Icon, { terminalPath } from './Icon'

// Actions of a project, shown on the top bar of the project and of its flows.
export default function ProjectActions({ projectId }: { projectId: string }) {
  const openTerminal = useOpenProjectTerminal(projectId)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        onClick={() => openTerminal.mutate()}
        disabled={openTerminal.isPending}
        className="px-5 py-2.5"
      >
        <Icon>
          <path d={terminalPath} />
        </Icon>
        Open in Terminal
      </Button>
    </div>
  )
}
