import ProviderIcon from './ProviderIcon'
import { providerIcons, type ProviderIconId } from './providerIcons'

// Field that chooses the tool of a provider: the same segmented look as the other choices of the
// app (a neutral highlight, not a coloured fill: the accent is for the main action).
export default function IconPicker({
  value,
  onChange,
}: {
  value: ProviderIconId
  onChange: (icon: ProviderIconId) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Tool"
      className="flex h-10 gap-0.5 rounded-full bg-well p-1 ring-1 ring-line-strong"
    >
      {providerIcons.map((icon) => {
        const selected = icon.id === value
        return (
          <button
            key={icon.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(icon.id)}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
              selected ? 'bg-[#262a30] text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            <ProviderIcon icon={icon.id} className="size-4 shrink-0" />
            {icon.label}
          </button>
        )
      })}
    </div>
  )
}
