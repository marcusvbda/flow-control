import { useState } from 'react'
import Button from '../../components/Button'
import Icon, {
  checkCirclePath,
  checkPath,
  chevronDownPath,
  chevronRightPath,
  codePath,
  documentShapes,
  folderPath,
  searchShapes,
} from '../../components/Icon'
import SearchInput from '../../components/SearchInput'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ReviewFile } from '../../services/review'
import EmptyState from '../../components/EmptyState'

interface Folder {
  name: string
  path: string
  folders: Folder[]
  files: ReviewFile[]
}

function buildTree(files: ReviewFile[]) {
  const root: Folder = { name: '', path: '', folders: [], files: [] }
  for (const file of files) {
    let folder = root
    for (const name of file.path.split('/').slice(0, -1)) {
      let next = folder.folders.find((item) => item.name === name)
      if (!next) {
        next = { name, path: `${folder.path}${name}/`, folders: [], files: [] }
        folder.folders.push(next)
      }
      folder = next
    }
    folder.files.push(file)
  }
  // A folder that only has another folder is shown with it, in one line ("modules/api").
  function join(folder: Folder): Folder {
    let joined = folder
    while (joined.files.length === 0 && joined.folders.length === 1) {
      const [only] = joined.folders
      joined = { ...only, name: `${joined.name}/${only.name}` }
    }
    return { ...joined, folders: joined.folders.map(join) }
  }
  return { ...root, folders: root.folders.map(join) }
}

const filesOf = (folder: Folder): ReviewFile[] => [
  ...folder.files,
  ...folder.folders.flatMap(filesOf),
]

const isCode = (path: string) =>
  !/\.(md|mdx|txt|json|ya?ml|toml|lock|csv|svg|png|jpe?g)$/i.test(path)

// Which files the list shows. It starts with those that are still to be looked at.
const views = [
  { id: 'pending', label: 'Not viewed', has: (file: ReviewFile) => !file.reviewed },
  { id: 'viewed', label: 'Viewed', has: (file: ReviewFile) => file.reviewed },
  { id: 'all', label: 'All', has: () => true },
] as const

// Selects files. Half selected, such as a folder with only some of its files, it shows a dash.
function Pick({
  label,
  checked,
  partial = false,
  onChange,
}: {
  label: string
  checked: boolean
  partial?: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      title={label}
      checked={checked}
      ref={(input) => {
        if (input) input.indeterminate = partial && !checked
      }}
      onChange={(event) => onChange(event.target.checked)}
      className="size-4 shrink-0 cursor-pointer"
    />
  )
}

// The files that changed, in their folders, with a search and a filter by what was viewed. A dot
// says which were. They can be marked as viewed, or not, all at once or those that are selected.
export default function FileTree({
  files,
  selected,
  onSelect,
  readOnly,
  saving,
  onMark,
}: {
  files: ReviewFile[]
  selected: string
  onSelect: (path: string) => void
  // An approved review is not marked anymore.
  readOnly: boolean
  saving: boolean
  // "done" is called when they were saved.
  onMark: (files: ReviewFile[], reviewed: boolean, done: () => void) => void
}) {
  const [search, setSearch] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [view, setView] = useState<(typeof views)[number]['id']>('pending')
  const query = useDebouncedValue(search).trim().toLowerCase()
  const inView = files.filter(views.find((item) => item.id === view)?.has ?? (() => true))
  const shown = inView.filter((file) => file.path.toLowerCase().includes(query))
  const tree = buildTree(shown)
  const reviewed = files.filter((file) => file.reviewed).length
  // A file that the filter hides, or that left the changes, is not selected anymore.
  const chosen = inView.filter((file) => picked.includes(file.path))
  // What the buttons act on: the selected files, or else all that are shown.
  const targets = chosen.length > 0 ? chosen : shown

  const isPicked = (file: ReviewFile) => picked.includes(file.path)

  function pick(items: ReviewFile[], on: boolean) {
    const paths = items.map((item) => item.path)
    const others = picked.filter((path) => !paths.includes(path))
    setPicked(on ? [...others, ...paths] : others)
  }

  function mark(reviewed: boolean) {
    onMark(targets, reviewed, () => setPicked([]))
  }

  // How many the buttons act on, when they are not all the files.
  const which = chosen.length > 0 || query ? targets.length : 0

  function row(file: ReviewFile, depth: number) {
    return (
      // The boxes make one column at the left, as the one that picks them all; only the name is
      // indented, with room for a folder's arrow, so that names and icons line up by level.
      <li
        key={file.path}
        className={`flex items-center gap-2 rounded-lg pl-2 ${file.path === selected ? 'bg-white/8 text-ink' : 'text-ink-2 hover:bg-white/4'}`}
      >
        {!readOnly && (
          <Pick
            label={`Select ${file.path}`}
            checked={isPicked(file)}
            onChange={(on) => pick([file], on)}
          />
        )}
        <button
          type="button"
          aria-current={file.path === selected}
          onClick={() => onSelect(file.path)}
          title={`${file.path} (${file.status})`}
          style={{ paddingLeft: `${depth}rem` }}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        >
          <span aria-hidden className="size-4 shrink-0" />
          {isCode(file.path) ? (
            <Icon className="size-4">
              <path d={codePath} />
            </Icon>
          ) : (
            <Icon className="size-4">{documentShapes}</Icon>
          )}
          <span
            className={`min-w-0 flex-1 truncate text-sm ${file.status === 'deleted' ? 'line-through opacity-70' : ''}`}
          >
            {file.path.split('/').pop()}
          </span>
          <span className="shrink-0 text-xs text-emerald-400 tabular-nums">+{file.additions}</span>
          <span className="shrink-0 text-xs text-red-400 tabular-nums">−{file.deletions}</span>
          <span
            className={`size-2.5 shrink-0 rounded-full ${file.reviewed ? 'bg-emerald-400' : 'border border-muted'}`}
          />
          <span className="sr-only">{file.reviewed ? 'Viewed' : 'Not viewed'}</span>
        </button>
      </li>
    )
  }

  function folder(item: Folder, depth: number) {
    // While searching, everything that was found is shown.
    const open = query !== '' || !closed.includes(item.path)
    const inside = filesOf(item)
    const on = inside.filter(isPicked).length
    return (
      <li key={item.path} className={depth === 0 ? 'border-t border-line pt-2 first:border-0' : ''}>
        <div className="flex items-center gap-2 pl-2">
          {!readOnly && (
            <Pick
              label={`Select the files of ${item.name}`}
              checked={on === inside.length}
              partial={on > 0}
              onChange={(value) => pick(inside, value)}
            />
          )}
          <button
            type="button"
            aria-expanded={open}
            onClick={() =>
              setClosed(open ? [...closed, item.path] : closed.filter((path) => path !== item.path))
            }
            style={{ paddingLeft: `${depth}rem` }}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          >
            <Icon className="size-4">
              <path d={open ? chevronDownPath : chevronRightPath} />
            </Icon>
            <Icon className="size-4 text-brand">
              <path d={folderPath} />
            </Icon>
            <span className="min-w-0 truncate font-medium">{item.name}</span>
            <span className="shrink-0 text-muted">({inside.length})</span>
          </button>
        </div>
        {open && <ul className="flex flex-col gap-0.5">{children(item, depth + 1)}</ul>}
      </li>
    )
  }

  function children(item: Folder, depth: number) {
    return [
      ...item.folders.map((child) => folder(child, depth)),
      ...item.files.map((file) => row(file, depth)),
    ]
  }

  return (
    <section
      aria-label="Changed files"
      className="flex min-h-0 min-w-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">
          Changed files <span className="font-normal text-muted">{files.length}</span>
        </h2>
        <p className="text-xs text-muted tabular-nums">
          {reviewed} of {files.length} viewed
        </p>
      </div>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search files"
        size="sm"
        material="tinted"
        className="w-full shrink-0"
      />
      <div
        role="group"
        aria-label="Show files"
        className="flex shrink-0 flex-wrap gap-0.5 rounded-[10px] bg-white/5 p-0.5 text-xs"
      >
        {views.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={view === item.id}
            onClick={() => {
              setView(item.id)
              setPicked([])
            }}
            className={`flex-auto cursor-pointer rounded-md px-1.5 py-1 font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-brand ${view === item.id ? 'bg-[#262a30] text-ink' : 'text-muted hover:text-ink'}`}
          >
            {item.label} ({files.filter(item.has).length})
          </button>
        ))}
      </div>
      {!readOnly && shown.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pl-2 text-xs">
          <Pick
            label="Select all the files"
            checked={shown.every(isPicked)}
            partial={shown.some(isPicked)}
            onChange={(on) => pick(shown, on)}
          />
          <Button
            variant="secondary"
            onClick={() => mark(true)}
            title="Mark as viewed"
            disabled={saving || targets.every((file) => file.reviewed)}
            className="flex-1 gap-1.5!"
          >
            <Icon className="size-3.5">
              <path d={checkPath} />
            </Icon>
            {which ? `Mark (${which})` : 'Mark all'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => mark(false)}
            title="Mark as not viewed"
            disabled={saving || !targets.some((file) => file.reviewed)}
            className="flex-1"
          >
            {which ? `Unmark (${which})` : 'Unmark all'}
          </Button>
        </div>
      )}
      <ul className="scroll-minimal -mx-1 flex max-h-80 min-h-0 flex-col gap-0.5 overflow-x-hidden overflow-y-auto px-1 @3xl:max-h-none">
        {children(tree, 0)}
      </ul>
      {shown.length === 0 &&
        (query ? (
          <EmptyState
            compact
            icon={searchShapes}
            title={`No file matches "${search.trim()}"`}
            action={
              <Button variant="secondary" onClick={() => setSearch('')}>
                Clear search
              </Button>
            }
          />
        ) : view === 'pending' ? (
          <EmptyState compact icon={<path d={checkCirclePath} />} title="All files are viewed">
            Choose "Viewed" or "All" to see them again.
          </EmptyState>
        ) : (
          <EmptyState compact icon={documentShapes} title="No viewed files yet">
            A file shows up here when you mark it as viewed.
          </EmptyState>
        ))}
    </section>
  )
}
