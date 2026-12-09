import { useMutation } from '@tanstack/react-query'
import { useId } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath } from '../../components/Icon'
import { api } from '../../services/backend'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

const filePath = 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Zm0 0v5h5'

interface TreeItem {
  name: string
  file?: boolean
  children?: TreeItem[]
}

// Example of what is created inside the workspace.
const tree: TreeItem = {
  name: 'flowcontrol/',
  children: [
    {
      name: 'projects/',
      children: [
        {
          name: 'amazing-project/',
          children: [{ name: 'flows/' }, { name: 'config.yml', file: true }],
        },
      ],
    },
  ],
}

// Each item draws its own connector: a vertical line that stops at the item's row when it is
// the last one, and a short horizontal line to the item.
function TreeNode({
  item,
  root = false,
  last = false,
}: {
  item: TreeItem
  root?: boolean
  last?: boolean
}) {
  const connector = `before:absolute before:top-0 before:left-0 before:w-px before:bg-line ${
    last ? 'before:h-3.5' : 'before:h-full'
  } after:absolute after:top-3.5 after:left-0 after:h-px after:w-4 after:bg-line`

  return (
    <li className={root ? '' : `relative pl-6 ${connector}`}>
      <span className="flex items-center gap-2 py-1">
        <Icon className="size-5 shrink-0 text-brand">
          <path d={item.file ? filePath : folderPath} />
        </Icon>
        {root ? (
          <span>
            {item.name.slice(0, -1)}
            <span className="text-brand">/</span>
          </span>
        ) : (
          item.name
        )}
      </span>
      {item.children && (
        <ul className="ml-2.5">
          {item.children.map((child, index) => (
            <TreeNode key={child.name} item={child} last={index === item.children!.length - 1} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function Workspace() {
  const { data, loadingDefaults, stepError, update, back, next } = useWizard()
  const inputId = useId()

  // Opens the native folder picker, which is shown by the backend.
  const picker = useMutation({
    mutationFn: () =>
      api<{ path: string | null }>('/api/system/pick-directory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initial: data.workspaceDir || null }),
      }),
    // The path is null when the user cancels the picker: keep the current folder.
    onSuccess: ({ path }) => {
      if (path) update({ workspaceDir: path })
    },
  })

  return (
    <StepLayout
      icon={<path d={folderPath} />}
      title={
        <>
          Choose your <span className="text-brand">Workspace</span>
        </>
      }
      subtitle="Select the folder where FlowControl will store your projects, flows and files."
      footer={
        <>
          <Button variant="secondary" onClick={back} className="px-6">
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          <Button onClick={next} disabled={stepError !== null} className="px-6">
            Continue
            <Icon>
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </Icon>
          </Button>
        </>
      }
    >
      <div className="flex w-full flex-col gap-2">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div
            className={`flex flex-1 items-center gap-3 rounded-lg border bg-surface px-4 focus-within:border-brand ${
              stepError && !loadingDefaults ? 'border-red-400/70' : 'border-muted/50'
            }`}
          >
            <Icon className="size-5 shrink-0 text-brand">
              <path d={folderPath} />
            </Icon>
            <label htmlFor={inputId} className="sr-only">
              Workspace folder
            </label>
            <input
              id={inputId}
              type="text"
              value={data.workspaceDir}
              readOnly
              placeholder={loadingDefaults ? 'Loading...' : 'Choose a folder'}
              aria-invalid={stepError !== null && !loadingDefaults}
              aria-describedby={`${inputId}-error`}
              spellCheck={false}
              className="w-full cursor-default bg-transparent py-3 text-lg outline-none placeholder:text-muted/70"
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => picker.mutate()}
            disabled={picker.isPending}
            className="px-6"
          >
            <Icon className="size-5 text-brand">
              <path d={folderPath} />
            </Icon>
            {picker.isPending ? 'Choosing...' : 'Browse...'}
          </Button>
        </div>

        <p id={`${inputId}-error`} role="alert" className="min-h-5 text-sm text-red-400">
          {picker.isError
            ? 'Could not open the folder picker on this system.'
            : loadingDefaults
              ? ''
              : stepError}
        </p>
      </div>

      <section className="grid w-full gap-6 rounded-xl border border-brand/40 bg-surface p-6 md:grid-cols-[1fr_auto] md:gap-0">
        <div className="flex gap-4 md:pr-8">
          <Icon className="size-7 shrink-0 text-brand">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
          </Icon>
          <div>
            <h2 className="text-lg font-semibold">What is a Workspace?</h2>
            <p className="mt-2 max-w-md leading-relaxed text-muted">
              It's the base folder where FlowControl will organize your data, including projects,
              flows, tasks and Markdown files.
            </p>
          </div>
        </div>

        <ul className="md:border-l md:border-line md:pl-10" aria-hidden="true">
          <TreeNode item={tree} root />
        </ul>
      </section>
    </StepLayout>
  )
}
