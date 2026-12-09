import Button from './Button'
import Icon, { gearShapes, terminalPath } from './Icon'

// Actions of a project, shown on the top bar of the project and of its flows.
export default function ProjectActions() {
  return (
    <div className="flex items-center gap-3">
      <Button variant="secondary" className="px-5 py-2.5">
        <Icon>
          <path d={terminalPath} />
        </Icon>
        Open in Terminal
      </Button>
      <Button variant="secondary" className="px-5 py-2.5">
        <Icon>{gearShapes}</Icon>
        Settings
      </Button>
    </div>
  )
}
