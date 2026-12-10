import { useState } from 'react'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import ProviderForm from './ProviderForm'
import type { Provider } from './schemas'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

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
      title={
        <>
          Configure your <span className="text-brand">AI Providers</span>
        </>
      }
      subtitle="Add the AI providers you use and define a terminal alias for each one."
      footer={
        <>
          <Button variant="secondary" onClick={back} className="px-6">
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          <Button
            onClick={next}
            disabled={stepError !== null}
            title={stepError ?? undefined}
            className="px-6"
          >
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
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-muted/40 px-6 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
                <ProviderIcon icon="generic" className="size-6" />
              </span>
              <div>
                <p className="font-semibold">No providers yet</p>
                <p className="mt-1 text-sm text-muted">
                  Add at least one AI tool that you run from the terminal to continue.
                </p>
              </div>
            </div>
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
                        <code className="rounded border border-brand/40 bg-brand/15 px-2 py-0.5 font-mono text-sm break-all text-brand">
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

        <aside className="flex flex-col gap-3 rounded-xl border border-brand/40 bg-surface p-5 lg:col-start-2 lg:row-span-3 lg:row-start-2">
          <h2 className="flex items-center gap-3 text-lg font-semibold">
            <Icon className="size-6 shrink-0 text-brand">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" />
            </Icon>
            What is a Provider?
          </h2>
          <p className="leading-relaxed text-muted">
            A provider is an AI tool you can run from the terminal, such as Claude, Codex, or
            others.
          </p>
          <p className="leading-relaxed text-muted">
            The alias is the command you will use when FlowControl executes tasks.
          </p>
          <div className="mt-1 rounded-lg border border-line bg-canvas p-3 text-sm">
            <p className="text-muted">Example:</p>
            <p className="mt-1 flex items-center gap-2 font-mono">
              <Icon className="size-4 shrink-0 text-brand">
                <path d="m9 6 6 6-6 6" />
              </Icon>
              <span>claude-work "implement the task"</span>
            </p>
          </div>
        </aside>
      </div>
    </StepLayout>
  )
}
