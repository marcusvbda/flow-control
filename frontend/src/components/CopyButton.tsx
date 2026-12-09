import { useState } from 'react'
import Icon, { copyShapes } from './Icon'

// Copies "text" to the clipboard and shows a check for a moment.
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)

  async function copy(event: React.MouseEvent) {
    // Inside clickable cards: copying must not also select the card.
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // The clipboard can be blocked by the system: there is nothing to confirm then.
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={copied ? 'Copied!' : 'Copy'}
      className="shrink-0 cursor-pointer rounded p-1 text-white/85 transition hover:bg-brand/30 focus-visible:outline-2 focus-visible:outline-brand"
    >
      <Icon className="size-4">{copied ? <path d="m5 12 5 5 9-10" /> : copyShapes}</Icon>
    </button>
  )
}
