import { useId } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath } from '../../components/Icon'
import { useDirectoryPicker } from '../../services/directoryPicker'

// Read-only path with a button that opens the folder picker.
export default function DirectoryField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (path: string) => void
}) {
  const id = useId()
  const picker = useDirectoryPicker(value, onChange)

  return (
    <div className="mt-3 md:pl-16">
      <div className="flex flex-wrap gap-4">
        <div className="flex min-w-0 flex-1 basis-48 items-center gap-3 rounded-lg border border-line bg-canvas/60 px-4 focus-within:border-brand">
          <Icon className="size-5 shrink-0 text-white/90">
            <path d={folderPath} />
          </Icon>
          <label htmlFor={id} className="sr-only">
            {label}
          </label>
          <input
            id={id}
            type="text"
            value={value}
            readOnly
            spellCheck={false}
            className="w-full min-w-0 cursor-default truncate bg-transparent py-3 text-lg outline-none"
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => picker.mutate()}
          disabled={picker.isPending}
          className="shrink-0 px-5 py-2.5"
        >
          <Icon>
            <path d={folderPath} />
          </Icon>
          {picker.isPending ? 'Choosing...' : 'Change...'}
        </Button>
      </div>
      {picker.isError && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          Could not open the folder picker on this system.
        </p>
      )}
    </div>
  )
}
