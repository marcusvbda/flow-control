import { useState } from 'react'
import { useToastStore } from '../stores/toast'
import Icon, { copyShapes } from './Icon'

// Copies "text" to the clipboard and shows a check for a moment. The check says it where the eye
// already is; a toast is only for when it fails.
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const showToast = useToastStore((state) => state.show)

  async function copy(event: React.MouseEvent) {
    // Inside clickable cards: copying must not also select the card.
    event.stopPropagation()
    event.preventDefault()
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // The clipboard can be blocked by the system.
      showToast(
        { tone: 'error', title: 'Could not copy', description: 'The clipboard is blocked.' },
        3000,
      )
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={copied ? 'Copied' : 'Copy'}
      className={`flex size-6 shrink-0 cursor-pointer items-center justify-center rounded transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
        copied ? 'text-emerald-300' : 'text-muted hover:bg-white/8 hover:text-ink'
      }`}
    >
      <Icon className="size-3.5">{copied ? <path d="m5 12 5 5 9-10" /> : copyShapes}</Icon>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </button>
  )
}
