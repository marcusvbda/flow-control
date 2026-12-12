import { useId } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath } from '../../components/Icon'
import { useDirectoryPicker } from '../../services/directoryPicker'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'
import TextField from '../../components/TextField'

const filePath = 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Zm0 0v5h5'

interface TreeItem {
  name: string
  file?: boolean
  children?: TreeItem[]
}

// What the app really writes inside the workspace (one project shown, its name a placeholder).
const tree: TreeItem = {
  name: 'VibeFlow/',
  children: [
    {
      name: 'projects/',
      children: [
        {
          name: '<project>/',
          children: [{ name: 'flows/' }, { name: 'context/' }],
        },
      ],
    },
    { name: 'actions/' },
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
      <span className="flex items-center gap-2 py-1 font-mono text-sm text-ink-2">
        <Icon className="size-4 shrink-0 text-muted">
          <path d={item.file ? filePath : folderPath} />
        </Icon>
        {root ? (
          <span>
            {item.name.slice(0, -1)}
            <span className="text-brand-soft">/</span>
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

  const picker = useDirectoryPicker(data.workspaceDir, (path) => update({ workspaceDir: path }))

  return (
    <StepLayout
      icon={<path d={folderPath} />}
      title={<>Choose a workspace folder</>}
      subtitle="Select the folder where VibeFlow will store your projects, flows and files."
      footer={
        <>
          <Button variant="secondary" onClick={back}>
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          <Button onClick={next} disabled={stepError !== null}>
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
          <div className="flex min-w-0 flex-1 flex-col">
            <label htmlFor={inputId} className="sr-only">
              Workspace folder
            </label>
            <TextField
              id={inputId}
              type="text"
              value={data.workspaceDir}
              readOnly
              clearable={false}
              placeholder={loadingDefaults ? 'Loading...' : 'Choose a folder'}
              aria-invalid={stepError !== null && !loadingDefaults}
              aria-describedby={`${inputId}-error`}
              spellCheck={false}
              start={
                <Icon className="text-brand">
                  <path d={folderPath} />
                </Icon>
              }
              className="w-full"
            />
          </div>
          <Button variant="secondary" onClick={() => picker.mutate()} disabled={picker.isPending}>
            <Icon className="size-5 text-brand">
              <path d={folderPath} />
            </Icon>
            {picker.isPending ? 'Choosing...' : 'Browse...'}
          </Button>
        </div>

        <p id={`${inputId}-error`} role="alert" className="text-sm text-red-300 empty:hidden">
          {picker.isError
            ? 'Could not open the folder picker on this system.'
            : loadingDefaults
              ? ''
              : stepError}
        </p>
      </div>

      <section className="grid w-full gap-6 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[1fr_auto] md:gap-0">
        <div className="md:pr-8">
          <h2 className="font-semibold text-ink">What goes in it</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Plain folders and Markdown files: the flows of each project with their plans, the notes
            every flow reads, and your saved actions. Your code stays where it is; a project only
            points to it.
          </p>
        </div>

        <ul className="md:border-l md:border-line md:pl-10" aria-hidden="true">
          <TreeNode item={tree} root />
        </ul>
      </section>
    </StepLayout>
  )
}
