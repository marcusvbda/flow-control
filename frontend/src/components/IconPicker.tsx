import ProviderIcon from './ProviderIcon'
import { providerIcons, type ProviderIconId } from './providerIcons'

// Field that chooses the tool of a provider.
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
      className="flex h-11 gap-1 rounded-lg border border-muted/50 bg-canvas p-1"
    >
      {providerIcons.map((icon) => (
        <button
          key={icon.id}
          type="button"
          role="radio"
          aria-checked={icon.id === value}
          onClick={() => onChange(icon.id)}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-sm transition focus-visible:outline-2 focus-visible:outline-brand ${
            icon.id === value
              ? 'bg-brand/20 font-semibold ring-1 ring-brand'
              : 'text-muted hover:bg-line'
          }`}
        >
          <ProviderIcon icon={icon.id} className="size-4 shrink-0" />
          {icon.label}
        </button>
      ))}
    </div>
  )
}
