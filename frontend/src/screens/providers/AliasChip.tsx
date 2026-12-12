import CopyButton from '../../components/CopyButton'

// The alias is a command: it reads as code, with a button to copy it.
export default function AliasChip({ alias }: { alias: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-well py-0.5 pr-0.5 pl-2 font-mono text-xs text-ink-2 ring-1 ring-line">
      <span className="truncate">{alias}</span>
      <CopyButton text={alias} label={`Copy ${alias}`} />
    </span>
  )
}
