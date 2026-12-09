import CopyButton from '../../components/CopyButton'

// The alias, with a button to copy it.
export default function AliasChip({ alias }: { alias: string }) {
  return (
    <span className="inline-flex items-center gap-3 rounded-lg border border-brand/40 bg-brand/10 py-1.5 pr-2 pl-3">
      {alias}
      <CopyButton text={alias} label={`Copy ${alias}`} />
    </span>
  )
}
