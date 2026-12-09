import { useId, useState } from 'react'
import Button from '../../components/Button'
import Icon from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import { exampleProviders } from './example'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

const fieldClass =
  'flex items-center gap-3 rounded-lg border border-muted/50 bg-canvas px-3 focus-within:border-brand'

const iconButtonClass =
  'flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-line hover:text-white focus-visible:outline-2 focus-visible:outline-brand'

export default function Providers() {
  const { back, next } = useWizard()
  const [name, setName] = useState('')
  const [alias, setAlias] = useState('')
  const nameId = useId()
  const aliasId = useId()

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
          <Button onClick={next} className="px-6">
            Continue
            <Icon>
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </Icon>
          </Button>
        </>
      }
    >
      <div className="grid w-full gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_auto_auto_auto]">
        <h2 className="font-semibold lg:col-start-1 lg:row-start-1">Add a new provider</h2>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-end lg:col-start-1 lg:row-start-2"
        >
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className="text-sm font-medium">
              Provider name
            </label>
            <div className={fieldClass}>
              <ProviderIcon provider="claude" className="size-5 shrink-0" />
              <input
                id={nameId}
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Claude Work"
                className="w-full bg-transparent py-2.5 outline-none placeholder:text-muted/70"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={aliasId} className="flex items-center gap-2 text-sm font-medium">
              Alias (terminal command)
              <span title="The command FlowControl runs in the terminal for this provider">
                <Icon className="size-4 text-muted">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </Icon>
              </span>
            </label>
            <div className={fieldClass}>
              <Icon className="size-5 shrink-0 text-brand">
                <path d="m4 7 5 5-5 5M12 18h8" />
              </Icon>
              <input
                id={aliasId}
                type="text"
                value={alias}
                onChange={(event) => setAlias(event.target.value)}
                spellCheck={false}
                placeholder="claude-work"
                className="w-full bg-transparent py-2.5 outline-none placeholder:text-muted/70"
              />
            </div>
          </div>

          {/* No action yet: providers are not saved. */}
          <Button className="px-5 py-2.5">
            <Icon>
              <path d="M12 5v14M5 12h14" />
            </Icon>
            Add Provider
          </Button>
        </form>

        <h2 className="mt-3 font-semibold lg:col-start-1 lg:row-start-3">Your providers</h2>

        <div className="overflow-x-auto rounded-xl border border-line bg-surface p-1 lg:col-start-1 lg:row-start-4">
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
              {exampleProviders.map((provider) => (
                <tr key={provider.alias} className="border-t border-line">
                  <td className="px-3 py-2">
                    <span className="flex items-center gap-3">
                      <ProviderIcon provider={provider.icon} className="size-6 shrink-0" />
                      {provider.name}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <code className="rounded border border-brand/40 bg-brand/15 px-2 py-0.5 font-mono text-sm text-brand">
                      {provider.alias}
                    </code>
                  </td>
                  <td className="px-3 py-2">
                    <span className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${provider.name}`}
                        className={iconButtonClass}
                      >
                        <Icon>
                          <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </Icon>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${provider.name}`}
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
