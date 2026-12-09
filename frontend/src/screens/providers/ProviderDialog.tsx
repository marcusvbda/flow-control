import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon, { terminalPath } from '../../components/Icon'
import IconPicker from '../../components/IconPicker'
import InfoTip from '../../components/InfoTip'
import Modal from '../../components/Modal'
import type { ProviderIconId } from '../../components/providerIcons'
import type { SavedProvider } from '../../services/bootstrap'
import { useSaveProviders } from '../../services/providers'
import { useToastStore } from '../../stores/toast'
import { isAliasTaken, providerFormSchema } from '../onboarding/schemas'

const fieldClass =
  'flex h-11 items-center gap-3 rounded-lg border border-muted/50 bg-canvas px-3 focus-within:border-brand'

interface Draft {
  name: string
  alias: string
  icon: ProviderIconId
}

// "provider" is the one being edited, or null to add a new one.
function ProviderForm({
  provider,
  providers,
  onClose,
}: {
  provider: SavedProvider | null
  providers: SavedProvider[]
  onClose: () => void
}) {
  const [draft, setDraft] = useState<Draft>(provider ?? { name: '', alias: '', icon: 'generic' })
  const [error, setError] = useState<string | null>(null)
  const save = useSaveProviders()
  const showToast = useToastStore((state) => state.show)
  const nameId = useId()
  const aliasId = useId()
  const aliasTipId = useId()
  const errorId = useId()

  function change(patch: Partial<Draft>) {
    setDraft({ ...draft, ...patch })
    setError(null)
  }

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = providerFormSchema.safeParse(draft)
    if (!result.success) return setError(result.error.issues[0].message)
    if (isAliasTaken(providers, result.data.alias, provider?.id)) {
      return setError(`The command "${result.data.alias}" is already used by another provider.`)
    }
    const saved = { id: provider?.id ?? crypto.randomUUID(), ...result.data }
    save.mutate(
      provider
        ? providers.map((item) => (item.id === provider.id ? saved : item))
        : [...providers, saved],
      {
        onSuccess: () => {
          showToast({
            title: provider ? 'Provider updated' : 'Provider added',
            description: provider ? `${saved.name} was saved.` : `${saved.name} is ready to use.`,
          })
          onClose()
        },
        onError: () => setError('Could not save the provider. Please try again.'),
      },
    )
  }

  return (
    <form onSubmit={submit} aria-describedby={errorId} className="mt-5 flex flex-col gap-4">
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-end gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Icon</span>
          <IconPicker value={draft.icon} onChange={(icon) => change({ icon })} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className="text-sm font-medium">
            Provider name
          </label>
          <div className={fieldClass}>
            <input
              id={nameId}
              type="text"
              value={draft.name}
              onChange={(event) => change({ name: event.target.value })}
              placeholder="Claude Work"
              className="w-full bg-transparent outline-none placeholder:text-muted/70"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <label htmlFor={aliasId} className="text-sm font-medium">
            Alias (terminal command)
          </label>
          <InfoTip
            id={aliasTipId}
            text="The command FlowControl runs in the terminal to start this provider, such as claude-work."
          />
        </div>
        <div className={fieldClass}>
          <Icon className="size-5 shrink-0 text-brand">
            <path d={terminalPath} />
          </Icon>
          <input
            id={aliasId}
            aria-describedby={aliasTipId}
            type="text"
            value={draft.alias}
            onChange={(event) => change({ alias: event.target.value })}
            spellCheck={false}
            placeholder="claude-work"
            className="w-full bg-transparent outline-none placeholder:text-muted/70"
          />
        </div>
      </div>

      <p id={errorId} role="alert" className="min-h-5 text-sm text-red-400">
        {error}
      </p>

      <div className="flex justify-end gap-3">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={save.isPending}
          className="px-5 py-2.5"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} className="px-5 py-2.5">
          <Icon>
            <path d="m5 12 5 5 9-10" />
          </Icon>
          {save.isPending ? 'Saving...' : provider ? 'Save' : 'Add Provider'}
        </Button>
      </div>
    </form>
  )
}

// Window to add a provider, or to change the name, icon and alias of one. It is open while
// "open" is set, and "provider" is the one being edited (null to add a new one).
export default function ProviderDialog({
  open,
  provider,
  providers,
  onClose,
}: {
  open: boolean
  provider: SavedProvider | null
  providers: SavedProvider[]
  onClose: () => void
}) {
  return (
    <Modal open={open} title={provider ? 'Edit provider' : 'New provider'} onClose={onClose}>
      <ProviderForm
        key={provider?.id ?? 'new'}
        provider={provider}
        providers={providers}
        onClose={onClose}
      />
    </Modal>
  )
}
