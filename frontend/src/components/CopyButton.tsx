import { useState } from 'react'
import { useToastStore } from '../stores/toast'
import Icon, { copyShapes } from './Icon'

// Copies "text" to the clipboard, shows a check for a moment and tells it in a toast.
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const showToast = useToastStore((state) => state.show)

  async function copy(event: React.MouseEvent) {
    // Inside clickable cards: copying must not also select the card.
    event.stopPropagation()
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
    // Long values (paths) are cut: the toast only has to say what was copied.
    const preview = text.length > 80 ? `${text.slice(0, 77)}...` : text
    showToast({ title: 'Copied to clipboard', description: preview }, 2500)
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
