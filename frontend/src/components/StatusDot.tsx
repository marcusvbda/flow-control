// Small colored dot. The status is also available as text for screen readers.
export default function StatusDot({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`size-2.5 shrink-0 rounded-full ${ok ? 'bg-emerald-400' : 'bg-red-500'}`}
    />
  )
}
