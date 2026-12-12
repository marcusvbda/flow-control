import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import Loading from '../../components/Loading'
import { apiJson } from '../../services/backend'
import { bootstrapKey } from '../../services/bootstrap'
import { useToastStore } from '../../stores/toast'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[8rem_1fr]">
      <h3 className="text-sm font-medium text-muted">{label}</h3>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export default function Finish() {
  const { back, data } = useWizard()
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  const navigate = useNavigate()

  // The only moment when the wizard saves: until here, the data was only in memory.
  const save = useMutation({
    mutationFn: () =>
      apiJson('/api/system/bootstrap', 'PUT', {
        workspaceDir: data.workspaceDir,
        providers: data.providers,
      }),
    // Returning the promise keeps the button loading until the settings are loaded again. Then
    // the app has a workspace, so it hides the onboarding and shows the home.
    onSuccess: async () => {
      // The onboarding can be shown on any address (such as after resetting the settings). Going
      // to the home first, while the onboarding is still on screen, avoids a flash of that address.
      navigate('/', { replace: true })
      await queryClient.invalidateQueries({ queryKey: bootstrapKey })
      showToast({
        title: 'Welcome to VibeFlow!',
        description: 'Your environment is ready to use.',
      })
    },
  })

  return (
    <StepLayout
      icon={<path d="m5 12 5 5 9-10" />}
      title="Ready to go"
      subtitle="Check what VibeFlow will use. You can change the providers later, in AI Providers."
      footer={
        <>
          <Button variant="secondary" onClick={back} disabled={save.isPending}>
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          <Button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            aria-busy={save.isPending}
          >
            {save.isPending && <Loading onBrand classSpinner="size-4" />}
            {save.isPending ? 'Saving...' : 'Open VibeFlow'}
            {!save.isPending && (
              <Icon>
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </Icon>
            )}
          </Button>
        </>
      }
    >
      <section className="w-full max-w-2xl divide-y divide-line rounded-2xl border border-line bg-surface">
        <Row label="Workspace">
          <code className="block font-mono text-sm break-all text-ink-2">{data.workspaceDir}</code>
        </Row>
        <Row label="AI providers">
          <ul className="flex flex-wrap gap-2">
            {data.providers.map((provider) => (
              <li
                key={provider.id}
                className="flex items-center gap-2 rounded-full bg-well py-1 pr-3 pl-1.5 text-sm ring-1 ring-line"
              >
                <ProviderIcon icon={provider.icon} className="size-4" />
                <span className="text-ink">{provider.name}</span>
                <code className="font-mono text-xs text-muted">{provider.alias}</code>
              </li>
            ))}
          </ul>
        </Row>
      </section>

      <p role="alert" className="text-sm text-red-300 empty:hidden">
        {save.isError && 'Could not save your settings. Please try again.'}
      </p>
    </StepLayout>
  )
}
