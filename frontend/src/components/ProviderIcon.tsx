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
  // Face with goggles
  copilot: (
    <>
      <path d="M7 10.5c0-3 2.2-5.5 5-5.5s5 2.5 5 5.5V15a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" />
      <path d="M7 10.5c-2 0-3.5 1.2-3.5 3v.5c0 1 1 1.5 3.5 1.5m10-5c2 0 3.5 1.2 3.5 3v.5c0 1-1 1.5-3.5 1.5" />
      <path d="M9.8 12.5v1.8m4.4-1.8v1.8" />
    </>
  ),
  // Route that splits in two
  openrouter: (
    <>
      <path d="M3 12h4c3.5 0 3.5-6 7.5-6H19M7 12c3.5 0 3.5 6 7.5 6H19" />
      <path d="m17 3.5 3 2.5-3 2.5M17 15.5l3 2.5-3 2.5" />
    </>
  ),
  // Robot
  generic: (
    <>
      <path d="M12 8V4H8" />
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M2 14h2m16 0h2m-7-1v2m-6-2v2" />
    </>
  ),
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
