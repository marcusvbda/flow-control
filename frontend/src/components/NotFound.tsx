import { useNavigate } from 'react-router'
import Button from './Button'
import EmptyState from './EmptyState'
import { searchShapes } from './Icon'

export default function NotFound({ message }: { message: string }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto w-full max-w-2xl animate-rise px-4 py-16">
      <EmptyState
        icon={searchShapes}
        title={message}
        action={
          <Button variant="secondary" onClick={() => navigate('/')}>
            Back to projects
          </Button>
        }
      >
        It may have been deleted or renamed.
      </EmptyState>
    </div>
  )
}
