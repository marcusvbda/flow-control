export default function StatusBadge({ ok, children }: { ok: boolean; children: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium ${
        ok
          ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400'
          : 'border-red-400/30 bg-red-400/10 text-red-400'
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${ok ? 'bg-emerald-400' : 'bg-red-500'}`}
      />
      {children}
    </span>
  )
}
