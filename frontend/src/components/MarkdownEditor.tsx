import { useId, useState } from 'react'
import Markdown from './Markdown'

// A box to write markdown, with a tab to see how it looks. The box can be made taller by
// dragging its corner.
export default function MarkdownEditor({
  value,
  onChange,
  placeholder,
  label,
  previewClassName,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label: string
  // Styles of the preview, to look as where the text is read.
  previewClassName?: string
}) {
  const [preview, setPreview] = useState(false)
  const id = useId()
  const tabs = [
    { name: 'Write', selected: !preview, select: () => setPreview(false) },
    { name: 'Preview', selected: preview, select: () => setPreview(true) },
  ]

  return (
    <div className="rounded-lg border border-muted/50 bg-canvas focus-within:border-brand">
      <div
        role="tablist"
        aria-label={`${label} editor`}
        className="flex flex-wrap gap-1 border-b border-line p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.name}
            type="button"
            role="tab"
            // Tab goes from field to field: these are for the mouse.
            tabIndex={-1}
            aria-selected={tab.selected}
            aria-controls={id}
            onClick={tab.select}
            className={`cursor-pointer rounded-md px-3 py-1 text-sm transition focus-visible:outline-2 focus-visible:outline-brand ${
              tab.selected ? 'bg-line font-medium' : 'text-muted hover:text-white'
            }`}
          >
            {tab.name}
          </button>
        ))}
        <span className="ml-auto self-center pr-2 text-xs text-muted">Markdown</span>
      </div>

      <div id={id} role="tabpanel">
        {preview ? (
          <div className="h-[clamp(6rem,calc(100dvh-24rem),14rem)] overflow-y-auto px-3 py-2">
            {value.trim() ? (
              <Markdown className={previewClassName}>{value}</Markdown>
            ) : (
              <p className="text-muted/70">Nothing to preview.</p>
            )}
          </div>
        ) : (
          <textarea
            aria-label={label}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            spellCheck
            className="block h-[clamp(6rem,calc(100dvh-24rem),14rem)] w-full resize-y bg-transparent px-3 py-2 font-mono text-sm leading-relaxed outline-none placeholder:text-muted/70"
          />
        )}
      </div>
    </div>
  )
}
