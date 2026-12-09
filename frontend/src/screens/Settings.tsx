import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../components/Button'
import Icon, {
  folderPath,
  gearShapes,
  layersOutlineShapes,
  warningShapes,
} from '../components/Icon'
import PageShell from '../components/PageShell'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import SettingsSection from '../components/SettingsSection'
import { api } from '../services/backend'
import { bootstrapKey, useBootstrap } from '../services/bootstrap'
import DirectoryField from './settings/DirectoryField'

export default function Settings() {
  const queryClient = useQueryClient()
  const { data } = useBootstrap()

  const [workspaceDir, setWorkspaceDir] = useState(data?.workspaceDir ?? '')
  // Mock: the backend does not have a separate projects folder yet.
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [projectsDir, setProjectsDir] = useState(`${data?.workspaceDir ?? ''}/projects`)

  // TEMPORARY, while the onboarding is being tested: erases the settings, so that the app shows
  // the onboarding again.
  const reset = useMutation({
    mutationFn: () => api('/api/system/reset-settings', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bootstrapKey }),
  })

  return (
    <PageShell
      header={
        <PageHeader
          icon={gearShapes}
          title="Settings"
          subtitle="Manage the core configuration defined in the onboarding."
        >
          <Button className="px-5 py-2.5">
            <Icon>
              <path d="m5 12 5 5 9-10" />
            </Icon>
            Save Changes
          </Button>
        </PageHeader>
      }
    >
      <SettingsSection
        icon={<path d={folderPath} />}
        title="Workspace"
        detail="App Configs"
        description="Directory where FlowControl stores its own configuration (app, providers, etc.)."
      >
        <DirectoryField label="Workspace folder" value={workspaceDir} onChange={setWorkspaceDir} />
      </SettingsSection>

      <SettingsSection
        icon={layersOutlineShapes}
        title="Projects"
        detail="Flows and Files"
        description="Directory where your projects, flows and Markdown files are stored."
      >
        <DirectoryField label="Projects folder" value={projectsDir} onChange={setProjectsDir} />
      </SettingsSection>

      <SettingsSection
        icon={warningShapes}
        tone="danger"
        title="Danger Zone"
        description="Irreversible actions. Proceed with care."
      >
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-red-400/30 p-4">
          <div>
            <h3 className="font-semibold">Reset settings</h3>
            <p className="text-white/85">
              Erases your workspace and providers settings and starts the onboarding again.
            </p>
          </div>
          <Button
            variant="dangerOutline"
            onClick={() => setConfirmingReset(true)}
            className="px-5 py-2.5"
          >
            Reset settings
          </Button>
        </div>
      </SettingsSection>

      <ConfirmDialog
        open={confirmingReset}
        title="Reset all settings?"
        description="This erases your workspace and providers settings and takes you back to the onboarding. This action cannot be undone."
        confirmLabel="Yes, reset"
        pendingLabel="Resetting..."
        pending={reset.isPending}
        error={reset.isError ? 'Could not reset the settings. Please try again.' : undefined}
        onConfirm={() => reset.mutate()}
        onCancel={() => {
          setConfirmingReset(false)
          reset.reset()
        }}
      />
    </PageShell>
  )
}
