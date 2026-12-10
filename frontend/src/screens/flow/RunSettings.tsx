import { useId, type ReactNode } from 'react'
import Icon, { barChartPath, chevronDownPath, cubeShapes } from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import type { SavedProvider } from '../../services/bootstrap'
import type { Option, RunChoice, RunOptions } from '../../services/runOptions'

// A list to choose from, with an icon on the left. It is the native <select>, so that the
// keyboard, the screen readers and the phones work as they always do.
function Picker({
  label,
  icon,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
  className,
}: {
  label: string
  icon: ReactNode
  value: string
  options: Option[]
  // Shown when there is nothing to choose from.
  placeholder: string
  disabled?: boolean
  onChange: (value: string) => void
  className: string
}) {
  const id = useId()
  const empty = options.length === 0

  return (
    <div
      className={`relative flex min-w-0 items-center gap-3 px-3 py-2 focus-within:bg-line/40 ${className}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
        {icon}
      </span>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={empty ? '' : value}
        disabled={disabled || empty}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent py-1 pr-7 font-medium [color-scheme:dark] outline-none disabled:cursor-not-allowed disabled:text-muted"
      >
        {empty && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon className="pointer-events-none absolute right-5 size-4 text-white/90">
        <path d={chevronDownPath} />
      </Icon>
    </div>
  )
}

// What the flow will run with: the provider, its model and how much effort it puts in.
// The models and the effort levels are the ones of the selected provider; when it does not say
// which ones it has, there is nothing to choose and it uses its own default.
export default function RunSettings({
  providers,
  choice,
  options,
  loading,
  onChange,
}: {
  providers: SavedProvider[]
  choice: RunChoice
  // The options of the selected provider, or undefined while they are being read.
  options: RunOptions | undefined
  loading: boolean
  onChange: (choice: RunChoice) => void
}) {
  const provider = providers.find((item) => item.id === choice.providerId)
  const withDefault = (list: Option[]) =>
    list.length > 0 ? [{ value: '', label: 'Default' }, ...list] : []

  return (
    <div className="flex max-w-full min-w-0 flex-col divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface/60 lg:flex-row lg:divide-x lg:divide-y-0">
      <Picker
        label="Provider"
        icon={<ProviderIcon icon={provider?.icon ?? 'generic'} className="size-5" />}
        value={choice.providerId}
        options={providers.map((item) => ({ value: item.id, label: item.name }))}
        placeholder="No providers"
        onChange={(providerId) => onChange({ providerId, model: '', effort: '' })}
        className="lg:w-60"
      />
      <Picker
        label="Model"
        icon={<Icon className="size-5">{cubeShapes}</Icon>}
        value={choice.model}
        options={withDefault(options?.models ?? [])}
        placeholder={loading ? 'Loading…' : 'Provider default'}
        onChange={(model) => onChange({ ...choice, model })}
        className="lg:w-52"
      />
      <Picker
        label="Effort"
        icon={
          <Icon className="size-5">
            <path d={barChartPath} />
          </Icon>
        }
        value={choice.effort}
        options={withDefault(options?.efforts ?? [])}
        placeholder={loading ? 'Loading…' : 'Provider default'}
        onChange={(effort) => onChange({ ...choice, effort })}
        className="lg:w-44"
      />
    </div>
  )
}
