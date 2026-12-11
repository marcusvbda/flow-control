import { Link } from 'react-router'
import EmptyState from './EmptyState'
import { searchShapes } from './Icon'

export default function NotFound({ message }: { message: string }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16">
      <EmptyState
        icon={searchShapes}
        title={message}
        action={
          <Link
            to="/"
            className="rounded-lg border border-muted/50 px-5 py-2.5 font-medium hover:border-brand hover:bg-brand/20 focus-visible:outline-2 focus-visible:outline-brand"
          >
            Back to projects
          </Link>
        }
      >
        It may have been deleted or renamed.
      </EmptyState>
    </div>
  )
}
