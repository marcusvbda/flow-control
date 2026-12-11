import type { ReactNode } from 'react'
import type { ProviderIconId } from './providerIcons'

// Simple stand-ins for the logos of each provider.
const shapes: Record<ProviderIconId, ReactNode> = {
  // Sparkle
  claude: [0, 30, 60, 90, 120, 150].map((angle) => (
    <path key={angle} d="M12 2.5v19" transform={`rotate(${angle} 12 12)`} stroke="#e08a6a" />
  )),
  // Knot
  codex: [0, 60, 120].map((angle) => (
    <rect
      key={angle}
      x="6.5"
      y="3"
      width="11"
      height="18"
      rx="5.5"
      strokeWidth="1.6"
      transform={`rotate(${angle} 12 12)`}
    />
  )),
}

export default function ProviderIcon({
  icon,
  className = 'size-6',
}: {
  icon: ProviderIconId
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {shapes[icon]}
    </svg>
  )
}
