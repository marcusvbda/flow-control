import { useId } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath } from '../../components/Icon'
import { useDirectoryPicker } from '../../services/directoryPicker'
import { GlassInput } from '../../components/liquid-glass/glass-input'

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
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <GlassInput
          id={id}
          type="text"
          value={value}
          readOnly
          clearable={false}
          spellCheck={false}
          start={
            <Icon>
              <path d={folderPath} />
            </Icon>
          }
          className="w-0 min-w-0 flex-1 basis-48"
        />
        <Button
          variant="secondary"
          onClick={() => picker.mutate()}
          disabled={picker.isPending}
          className="shrink-0"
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
