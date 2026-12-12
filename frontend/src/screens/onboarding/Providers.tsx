import { useState } from 'react'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import ProviderForm from './ProviderForm'
import type { Provider } from './schemas'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'
import { terminalPath } from '../../components/Icon'
import EmptyState from '../../components/EmptyState'

const iconButtonClass =
  'flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-line hover:text-white focus-visible:outline-2 focus-visible:outline-brand'

export default function Providers() {
  const { data, stepError, update, back, next } = useWizard()
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = data.providers.find((provider) => provider.id === editingId) ?? null

  function save(provider: Provider) {
    const exists = data.providers.some((item) => item.id === provider.id)
    update({
      providers: exists
        ? data.providers.map((item) => (item.id === provider.id ? provider : item))
        : [...data.providers, provider],
    })
    setEditingId(null)
  }

  function remove(id: string) {
    update({ providers: data.providers.filter((provider) => provider.id !== id) })
    if (id === editingId) setEditingId(null)
  }

  return (
    <StepLayout
      icon={<path d="m4 7 5 5-5 5M12 18h8" />}
      title={<>Add the AI you use</>}
      subtitle="Add the AI providers you use and define a terminal alias for each one."
      footer={
        <>
          <Button variant="secondary" onClick={back}>
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          <Button onClick={next} disabled={stepError !== null} title={stepError ?? undefined}>
            Continue
            <Icon>
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </Icon>
          </Button>
        </>
      }
    >
      <div className="grid w-full gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_auto_auto_1fr]">
        <h2 className="font-semibold lg:col-start-1 lg:row-start-1">
          {editing ? `Edit ${editing.name}` : 'Add a new provider'}
        </h2>

        <div className="lg:col-start-1 lg:row-start-2">
          <ProviderForm
            key={editing?.id ?? 'new'}
            providers={data.providers}
            editing={editing}
            onSave={save}
            onCancel={() => setEditingId(null)}
          />
        </div>

        <h2 className="font-semibold lg:col-start-1 lg:row-start-3">Your providers</h2>

        <div className="lg:col-start-1 lg:row-start-4">
          {data.providers.length === 0 ? (
            <EmptyState compact icon={<path d={terminalPath} />} title="No providers yet">
              Add Claude Code or Codex to continue.
            </EmptyState>
          ) : (
            <div className="rounded-xl border border-line bg-surface p-1">
              <table className="w-full text-left">
                <thead className="text-sm text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Provider
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Alias (command)
                    </th>
                    <th scope="col" className="sr-only">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.providers.map((provider) => (
                    <tr
                      key={provider.id}
                      className={`border-t border-line ${provider.id === editingId ? 'bg-brand/10' : ''}`}
                    >
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-3">
                          <ProviderIcon icon={provider.icon} className="size-6 shrink-0" />
                          <span className="min-w-0 wrap-break-word">{provider.name}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <code className="rounded-md bg-well px-2 py-0.5 font-mono text-xs break-all text-ink-2 ring-1 ring-line">
                          {provider.alias}
                        </code>
                      </td>
                      <td className="px-3 py-2">
                        <span className="flex justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Edit ${provider.name}`}
                            onClick={() => setEditingId(provider.id)}
                            className={iconButtonClass}
                          >
                            <Icon>
                              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                            </Icon>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${provider.name}`}
                            onClick={() => remove(provider.id)}
                            className={iconButtonClass}
                          >
                            <Icon>
                              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v6m4-6v6" />
                            </Icon>
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 lg:col-start-2 lg:row-span-3 lg:row-start-2">
          <h2 className="font-semibold text-ink">What is a provider?</h2>
          <p className="text-sm leading-relaxed text-muted">
            Claude Code or Codex, as you run it in your terminal, with your own sign-in. Add one for
            each account you use.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            The alias is the command VibeFlow types to start it in a terminal.
          </p>
          <div className="mt-1 rounded-xl bg-well p-3 text-sm ring-1 ring-line">
            <p className="text-muted">Example:</p>
            <p className="mt-1 flex items-center gap-2 font-mono">
              <span className="text-brand-soft">$</span>
              <span className="text-ink-2">claude-work "implement the task"</span>
            </p>
          </div>
        </aside>
      </div>
    </StepLayout>
  )
}
