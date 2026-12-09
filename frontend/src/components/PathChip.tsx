import CopyButton from './CopyButton'
import Icon, { folderPath } from './Icon'

// A folder path with a button to copy it. Long paths are cut, the full path is in the tooltip.
export default function PathChip({ path, label }: { path: string; label: string }) {
  return (
    <span className="flex max-w-full min-w-0 items-center gap-2.5 rounded-lg border border-line bg-canvas/60 py-1 pr-1.5 pl-3">
      <Icon className="size-5 shrink-0 text-white/90">
        <path d={folderPath} />
      </Icon>
      <span title={path} className="truncate">
        {path}
      </span>
      <CopyButton text={path} label={`Copy ${label}`} />
    </span>
  )
}
