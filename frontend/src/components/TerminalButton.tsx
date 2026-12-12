import { useOpenShell } from '../services/shells'
import { terminalPath } from './Icon'
import IconButton from './IconButton'

// Opens a terminal in the folder of the project, in the dock at the bottom: a tool of the top bar
// of the project and of its flows.
export default function TerminalButton({ projectId }: { projectId: string }) {
  const openShell = useOpenShell()

  return (
    <IconButton
      variant="glass"
      label="Open a terminal in the project folder"
      onClick={() => openShell.mutate({ projectId })}
      disabled={openShell.isPending}
    >
      <path d={terminalPath} />
    </IconButton>
  )
}
