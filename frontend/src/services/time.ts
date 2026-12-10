const UNITS: [string, number][] = [
  ['y', 60 * 60 * 24 * 365],
  ['mo', 60 * 60 * 24 * 30],
  ['w', 60 * 60 * 24 * 7],
  ['d', 60 * 60 * 24],
  ['h', 60 * 60],
  ['m', 60],
]

// How long ago a date was, for a date in ISO format: "just now", "5m ago", "2h ago", "3d ago".
export function timeAgo(iso: string): string {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  const unit = UNITS.find(([, size]) => seconds >= size)
  return unit ? `${Math.floor(seconds / unit[1])}${unit[0]} ago` : 'just now'
}
