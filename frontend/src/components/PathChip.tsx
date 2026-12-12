import { shortPath } from '../services/paths'
import CopyButton from './CopyButton'

// A folder path, as code: the home folder as "~", the end of it kept in view when it is cut (the
// end is what tells two paths apart), the full path in the tooltip and in what is copied.
// "copy={false}": only the path, for a card that opens on a click anywhere (a button inside would
// be a hole in it).
export default function PathChip({
  path,
  label,
  copy = true,
}: {
  path: string
  label: string
  copy?: boolean
}) {
  if (!copy) {
    return (
      <span
        title={path}
        dir="rtl"
        className="block max-w-full min-w-0 truncate text-left font-mono text-xs text-ink-2"
      >
        <bdi dir="ltr">{shortPath(path)}</bdi>
      </span>
    )
  }
  return (
    <span className="group/path flex max-w-full min-w-0 items-center gap-1 rounded-md py-0.5 pr-0.5 pl-2 font-mono text-xs text-ink-2 hover:bg-white/4">
      {/* "rtl" cuts the start of the path, not its end; the "ltr" mark keeps the slashes in place. */}
      <span title={path} dir="rtl" className="min-w-0 truncate text-left">
        <bdi dir="ltr">{shortPath(path)}</bdi>
      </span>
      <span className="opacity-0 transition-opacity group-hover/path:opacity-100 focus-within:opacity-100">
        <CopyButton text={path} label={`Copy ${label}`} />
      </span>
    </span>
  )
}
