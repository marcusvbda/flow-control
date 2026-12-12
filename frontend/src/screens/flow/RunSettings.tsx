import type { ReactNode } from 'react'
import Icon, { barChartPath, cubeShapes } from '../../components/Icon'
import { GlassSelect } from '../../components/liquid-glass/glass-select'
import ProviderIcon from '../../components/ProviderIcon'
import type { SavedProvider } from '../../services/bootstrap'
import type { Option, RunChoice, RunOptions } from '../../services/runOptions'

// The select of the kit does not take an empty value: "Default" is this one.
const DEFAULT = '__default__'

// A list to choose from: the glass of its button stretches into the list. The icon goes before
// each option's name, so that it is also in the button.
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
  const empty = options.length === 0

  return (
    <GlassSelect
      label={label}
      value={empty ? null : value === '' ? DEFAULT : value}
      placeholder={placeholder}
      disabled={disabled || empty}
      onValueChange={(next) => onChange(next === DEFAULT || next === null ? '' : next)}
      options={options.map((option) => ({
        value: option.value === '' ? DEFAULT : option.value,
        label: (
          <span className="flex min-w-0 items-center gap-2">
            {icon}
            <span className="truncate">{option.label}</span>
          </span>
        ),
      }))}
      className={className}
    />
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
  compact = false,
  onChange,
}: {
  providers: SavedProvider[]
  choice: RunChoice
  // The options of the selected provider, or undefined while they are being read.
  options: RunOptions | undefined
  loading: boolean
  // In a toolbar: the labels are only for screen readers (the icon of each option says which
  // list it is, and its tooltip names it).
  compact?: boolean
  onChange: (choice: RunChoice) => void
}) {
  const provider = providers.find((item) => item.id === choice.providerId)
  const withDefault = (list: Option[]) =>
    list.length > 0 ? [{ value: '', label: 'Default' }, ...list] : []

  return (
    // Compact, on a phone: the three side by side in one row, not three rows of a fixed bar.
    <div
      className={
        compact
          ? 'grid w-full min-w-0 grid-cols-3 gap-2 sm:flex sm:w-auto [&>div]:min-w-0 [&>div>:first-child]:sr-only [&_button>*]:min-w-0 [&_button>*]:truncate max-sm:[&_button]:pr-2.5 max-sm:[&_button]:pl-3.5 max-sm:[&_button]:text-sm'
          : 'flex max-w-full min-w-0 flex-wrap gap-4'
      }
    >
      <Picker
        label="Provider"
        icon={<ProviderIcon icon={provider?.icon ?? 'claude'} className="size-4 shrink-0" />}
        value={choice.providerId}
        options={providers.map((item) => ({ value: item.id, label: item.name }))}
        placeholder="No providers"
        onChange={(providerId) => onChange({ providerId, model: '', effort: '' })}
        className="w-full! sm:w-52!"
      />
      <Picker
        label="Model"
        icon={<Icon className="size-4">{cubeShapes}</Icon>}
        value={choice.model}
        options={withDefault(options?.models ?? [])}
        placeholder={loading ? 'Loading…' : 'Provider default'}
        onChange={(model) => onChange({ ...choice, model })}
        className="w-full! sm:w-52!"
      />
      <Picker
        label="Effort"
        icon={
          <Icon className="size-4">
            <path d={barChartPath} />
          </Icon>
        }
        value={choice.effort}
        options={withDefault(options?.efforts ?? [])}
        placeholder={loading ? 'Loading…' : 'Provider default'}
        onChange={(effort) => onChange({ ...choice, effort })}
        className="w-full! sm:w-44!"
      />
    </div>
  )
}
