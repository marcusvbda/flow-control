// Simple stand-ins for the provider logos: a sparkle for Claude, a knot for Codex.
export default function ProviderIcon({
  provider,
  className = 'size-6',
}: {
  provider: 'claude' | 'codex'
  className?: string
}) {
  if (provider === 'claude') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#e08a6a"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={className}
      >
        {[0, 30, 60, 90, 120, 150].map((angle) => (
          <path key={angle} d="M12 2.5v19" transform={`rotate(${angle} 12 12)`} />
        ))}
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      className={className}
    >
      {[0, 60, 120].map((angle) => (
        <rect
          key={angle}
          x="6.5"
          y="3"
          width="11"
          height="18"
          rx="5.5"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
    </svg>
  )
}
