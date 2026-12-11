import type { ReactNode } from 'react'
import { useOpenShell } from '../services/shells'
import Button from './Button'
import Icon, { terminalPath } from './Icon'

// Actions of a project, shown on the top bar of the project and of its flows.
export default function ProjectActions({
  projectId,
  children,
}: {
  projectId: string
  // More actions, shown before the terminal one.
  children?: ReactNode
}) {
  const openShell = useOpenShell()

  return (
    // "ml-auto": at the right, also when a long breadcrumb sends the buttons to a line of their own.
    <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-3">
      {children}
      <Button
        variant="secondary"
        onClick={() => openShell.mutate({ projectId })}
        disabled={openShell.isPending}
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
