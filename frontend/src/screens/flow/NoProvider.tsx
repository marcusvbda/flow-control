import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import Icon, { cubeShapes } from '../../components/Icon'

// Shown where the provider pickers would be, when no provider is working: a flow cannot run
// without one.
export default function NoProvider({ hasProviders }: { hasProviders: boolean }) {
  const navigate = useNavigate()

  return (
    <div
      role="status"
      className="flex max-w-full min-w-0 flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
        <Icon className="size-5">{cubeShapes}</Icon>
      </span>
      <p className="min-w-0 flex-1 basis-56 text-sm">
        <span className="block font-semibold">No working provider</span>
        <span className="text-muted">
          {hasProviders
            ? 'None of your providers answered. Fix a command or add another one to run this flow.'
            : 'Add a provider to run this flow.'}
        </span>
      </p>
      <Button variant="secondary" onClick={() => navigate('/providers')} className="px-5 py-2.5">
        {hasProviders ? 'Manage providers' : 'Add a provider'}
      </Button>
    </div>
  )
}
