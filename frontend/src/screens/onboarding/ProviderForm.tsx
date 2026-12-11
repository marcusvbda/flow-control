import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import type { ProviderIconId } from '../../components/providerIcons'
import IconPicker from '../../components/IconPicker'
import InfoTip from '../../components/InfoTip'
import { isAliasTaken, providerFormSchema, type Provider } from './schemas'

const fieldClass =
  'flex h-11 items-center gap-3 rounded-lg border border-muted/50 bg-canvas px-3 focus-within:border-brand'

interface Draft {
  name: string
  alias: string
  icon: ProviderIconId
}

// Adds a provider, or edits the one in "editing". The parent gives it a new key to change
// between the two, which restarts the fields.
export default function ProviderForm({
  providers,
  editing,
  onSave,
  onCancel,
}: {
  providers: Provider[]
  editing: Provider | null
  onSave: (provider: Provider) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Draft>(
    editing ?? { name: '', alias: '', icon: 'claude' as const },
  )
  const [error, setError] = useState<string | null>(null)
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
    if (isAliasTaken(providers, result.data.alias, editing?.id)) {
      return setError(`The command "${result.data.alias}" is already used by another provider.`)
    }
    onSave({ id: editing?.id ?? crypto.randomUUID(), ...result.data })
    setDraft({ name: '', alias: '', icon: 'claude' })
  }

  const actions = (
    <div className="flex gap-2">
      {editing && (
        <Button variant="secondary" onClick={onCancel} className="h-11 px-4 py-0">
          Cancel
        </Button>
      )}
      <Button type="submit" className="h-11 px-5 py-0">
        <Icon>
          <path d={editing ? 'm5 12 5 5 9-10' : 'M12 5v14M5 12h14'} />
        </Icon>
        {editing ? 'Save' : 'Add Provider'}
      </Button>
    </div>
  )

  return (
    <form
      onSubmit={submit}
      aria-describedby={errorId}
      className="rounded-xl border border-line bg-surface p-4"
    >
      <div
        className={`grid gap-4 sm:items-end ${
          editing
            ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]'
            : 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]'
        }`}
      >
        <div className="col-span-full flex flex-col gap-2 sm:max-w-64">
          <span className="text-sm font-medium">Tool</span>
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

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor={aliasId} className="text-sm font-medium">
              Alias (terminal command)
            </label>
            <InfoTip
              id={aliasTipId}
              text="The command VibeFlow runs in the terminal to start this provider, such as claude-work."
            />
          </div>
          <div className={fieldClass}>
            <Icon className="size-5 shrink-0 text-brand">
              <path d="m4 7 5 5-5 5M12 18h8" />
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

        {!editing && actions}
      </div>

      {editing && <div className="mt-4 flex justify-end">{actions}</div>}

      <p id={errorId} role="alert" className="mt-2 min-h-5 text-sm text-red-400">
        {error}
      </p>
    </form>
  )
}
