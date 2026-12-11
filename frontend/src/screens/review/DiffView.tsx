import ActionMenu from '../../components/ActionMenu'
import Button from '../../components/Button'
import Icon, { codePath, copyShapes, documentShapes, messagePath } from '../../components/Icon'
import Loading from '../../components/Loading'
import { useFileDiff, type ReviewFile } from '../../services/review'
import { highlight } from './highlight'
import EmptyState from '../../components/EmptyState'

const rows = {
  add: { sign: '+', background: 'bg-emerald-500/15', mark: 'text-emerald-300' },
  del: { sign: '-', background: 'bg-red-500/20', mark: 'text-red-300' },
  context: { sign: ' ', background: '', mark: 'text-muted' },
}

// The changes of one file, line by line, with the box that marks it as viewed. The box is only a
// note for the user: approving does not need it.
export default function DiffView({
  projectId,
  flowId,
  file,
  readOnly,
  saving,
  onReviewed,
  onRequestChange,
}: {
  projectId: string
  flowId: string
  file: ReviewFile
  // Approved: there is nothing left to mark.
  readOnly: boolean
  saving: boolean
  onReviewed: (reviewed: boolean) => void
  // Opens the window of change requests, with this file.
  onRequestChange: () => void
}) {
  const { data, error, isPlaceholderData } = useFileDiff(projectId, flowId, file)
  // The one of the file that was chosen before is not shown under the name of this one.
  const diff = data && !(isPlaceholderData && data.path !== file.path) ? data : undefined

  return (
    <section
      aria-label={file.path}
      className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface/60"
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2">
        <Icon className="size-5 text-brand">
          <path d={codePath} />
        </Icon>
        <h2 className="min-w-0 flex-1 basis-40 font-semibold wrap-anywhere">{file.path}</h2>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-emerald-300 has-disabled:cursor-default">
          <input
            type="checkbox"
            checked={file.reviewed}
            disabled={readOnly || saving}
            onChange={(event) => onReviewed(event.target.checked)}
            className="size-4 cursor-pointer accent-emerald-500 disabled:cursor-default"
          />
          Viewed
        </label>
        <Button
          variant="secondary"
          onClick={onRequestChange}
          className="gap-2! px-3! py-1! text-sm"
        >
          <Icon className="size-4">
            <path d={messagePath} />
          </Icon>
          Request change
        </Button>
        <ActionMenu
          label={`More options for ${file.path}`}
          items={[
            {
              label: 'Copy path',
              icon: copyShapes,
              onSelect: () => void navigator.clipboard.writeText(file.path),
            },
          ]}
        />
      </div>
      <p className="flex flex-wrap gap-x-5 border-b border-line px-4 py-1.5 text-sm">
        <span>
          <span className="font-semibold text-emerald-400">+{file.additions}</span> additions
        </span>
        <span>
          <span className="font-semibold text-red-400">-{file.deletions}</span> deletions
        </span>
        <span className="text-muted capitalize">{file.status}</span>
      </p>

      {error ? (
        <p role="alert" className="p-4 text-red-400">
          Could not load the changes of this file: {error.message}
        </p>
      ) : !diff ? (
        <Loading className="py-10" />
      ) : diff.binary ? (
        <div className="p-4">
          <EmptyState compact icon={documentShapes} title="Binary file">
            Its content cannot be shown.
          </EmptyState>
        </div>
      ) : diff.lines.length === 0 ? (
        <div className="p-4">
          <EmptyState compact icon={documentShapes} title="Empty file">
            There is no line to show.
          </EmptyState>
        </div>
      ) : (
        // Long lines wrap: nothing scrolls sideways.
        <div className="py-2 font-mono text-[0.8rem] leading-5">
          {diff.lines.map((line, index) => {
            if (line.type === 'gap') {
              return (
                <div key={index} className="bg-line/60 px-4 text-muted">
                  ···
                </div>
              )
            }
            const row = rows[line.type]
            return (
              <div
                key={index}
                className={`grid grid-cols-[3rem_1.25rem_minmax(0,1fr)] ${row.background}`}
              >
                <span className="pr-2 text-right text-muted tabular-nums select-none">
                  {line.number}
                </span>
                <span className={`text-center select-none ${row.mark}`}>{row.sign}</span>
                <span className="pr-3 whitespace-pre-wrap wrap-anywhere [tab-size:4]">
                  {highlight(line.text, file.path).map((token, position) => (
                    <span key={position} className={token.style}>
                      {token.text}
                    </span>
                  ))}
                </span>
              </div>
            )
          })}
          {diff.truncated && (
            <p className="px-4 pt-2 text-amber-200">
              This file is too long to be shown whole. Open the project to see the rest.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
