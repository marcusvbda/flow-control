import type { ReactNode } from 'react'

// Outline icon: pass the SVG shapes (paths, circles) as children.
export default function Icon({
  children,
  className = 'size-5',
}: {
  children: ReactNode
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
      {children}
    </svg>
  )
}

export const folderPath =
  'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z'

export const layersShapes = (
  <>
    <path d="m12 3 9 4.5-9 4.5-9-4.5Z" fill="currentColor" />
    <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
  </>
)
