import { useId } from 'react'
import BrandName from './BrandName'

// The app's mark (the same drawing as public/logo.svg and the desktop icon): three waves of a
// flow on a carbon tile, the first one in the brand's teal.
export function LogoMark({ className = 'size-11' }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="6 6 88 88" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={`${id}carbon`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#262a2e" />
          <stop offset="1" stopColor="#0b0c0d" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="0.18" cy="0.12" r="0.75">
          <stop offset="0" stopColor="#00a19c" stopOpacity="0.22" />
          <stop offset="1" stopColor="#00a19c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="6" y="6" width="88" height="88" rx="22" fill={`url(#${id}carbon)`} />
      <rect x="6" y="6" width="88" height="88" rx="22" fill={`url(#${id}glow)`} />
      <rect
        x="6.6"
        y="6.6"
        width="86.8"
        height="86.8"
        rx="21.4"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.12"
        strokeWidth="1.2"
      />
      <g fill="none" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 27.5 50 40.5 72 27.5" stroke="#00a19c" />
        <path d="M28 43.5 50 56.5 72 43.5" stroke="#c9ced3" />
        <path d="M28 59.5 50 72.5 72 59.5" stroke="#5d646b" />
      </g>
    </svg>
  )
}

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <LogoMark className="size-9" />
      <span className="hidden sm:inline">
        <BrandName />
      </span>
    </div>
  )
}
