import { useState } from 'react'
import Icon, {
  chevronDownPath,
  chevronRightPath,
  codePath,
  documentShapes,
  folderPath,
} from '../../components/Icon'
import SearchInput from '../../components/SearchInput'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ReviewFile } from '../../services/review'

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

const count = (folder: Folder): number =>
  folder.files.length + folder.folders.reduce((total, item) => total + count(item), 0)

const isCode = (path: string) =>
  !/\.(md|mdx|txt|json|ya?ml|toml|lock|csv|svg|png|jpe?g)$/i.test(path)

// The files that changed, in their folders, with a search. A dot says which were reviewed.
export default function FileTree({
  files,
  selected,
  onSelect,
}: {
  files: ReviewFile[]
  selected: string
  onSelect: (path: string) => void
}) {
  const [search, setSearch] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const query = useDebouncedValue(search).trim().toLowerCase()
  const tree = buildTree(files.filter((file) => file.path.toLowerCase().includes(query)))
  const reviewed = files.filter((file) => file.reviewed).length

  function row(file: ReviewFile, depth: number) {
    return (
      <li key={file.path}>
        <button
          type="button"
          aria-current={file.path === selected}
          onClick={() => onSelect(file.path)}
          title={`${file.path} (${file.status})`}
          style={{ paddingLeft: `${depth * 1 + 0.5}rem` }}
          className={`flex w-full cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${file.path === selected ? 'bg-brand/25' : 'hover:bg-line'}`}
        >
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
          <span className="shrink-0 text-xs text-red-400 tabular-nums">-{file.deletions}</span>
          <span
            className={`size-2.5 shrink-0 rounded-full ${file.reviewed ? 'bg-emerald-400' : 'border border-muted'}`}
          />
          <span className="sr-only">{file.reviewed ? 'Reviewed' : 'Not reviewed'}</span>
        </button>
      </li>
    )
  }

  function folder(item: Folder, depth: number) {
    // While searching, everything that was found is shown.
    const open = query !== '' || !closed.includes(item.path)
    return (
      <li key={item.path} className={depth === 0 ? 'border-t border-line pt-2 first:border-0' : ''}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() =>
            setClosed(open ? [...closed, item.path] : closed.filter((path) => path !== item.path))
          }
          style={{ paddingLeft: `${depth * 1}rem` }}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        >
          <Icon className="size-4">
            <path d={open ? chevronDownPath : chevronRightPath} />
          </Icon>
          <Icon className="size-4 text-brand">
            <path d={folderPath} />
          </Icon>
          <span className="min-w-0 truncate font-medium">{item.name}</span>
          <span className="shrink-0 text-muted">({count(item)})</span>
        </button>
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
      className="flex min-h-0 min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface/60 p-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Changed Files ({files.length})</h2>
        <p className="text-sm text-muted">
          {reviewed} of {files.length} reviewed
        </p>
      </div>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search files..."
        className="shrink-0 [&_input]:py-2 [&_input]:text-sm"
      />
      <ul className="flex max-h-80 min-h-0 flex-col gap-1 overflow-x-hidden overflow-y-auto @4xl:max-h-none">
        {children(tree, 0)}
      </ul>
      {tree.folders.length + tree.files.length === 0 && (
        <p className="text-sm text-muted">No files found.</p>
      )}
    </section>
  )
}
