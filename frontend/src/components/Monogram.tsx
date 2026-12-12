// The initials of a project, on a graphite tile: projects are told apart at a glance by their
// names, which a row of identical folder icons never did.
export default function Monogram({
  name,
  className = 'size-10 text-sm',
}: {
  name: string
  className?: string
}) {
  const words = name
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase()
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl border border-line-strong bg-linear-to-b from-[#24282e] to-[#16181c] font-semibold tracking-wide text-ink-2 ${className}`}
    >
      {initials}
    </span>
  )
}
