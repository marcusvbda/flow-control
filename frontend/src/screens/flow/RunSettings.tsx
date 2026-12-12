import type { ReactNode } from 'react'
import Icon, { barChartPath, cubeShapes } from '../../components/Icon'
import ProviderIcon from '../../components/ProviderIcon'
import Select from '../../components/Select'
import type { SavedProvider } from '../../services/bootstrap'
import type { Option, RunChoice, RunOptions } from '../../services/runOptions'

// The select does not take an empty value: "Default" is this one.
const DEFAULT = '__default__'

// A list to choose from. The icon goes before each option's name.
function Picker({
  label,
  hideLabel,
  icon,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
  className,
}: {
  label: string
  hideLabel: boolean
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
    <Select
      label={label}
      hideLabel={hideLabel}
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
// Every select is 40px tall, the height of the buttons beside it: put them in a row with
// "items-end", so that the buttons line up with the selects and not with their labels.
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
  // In a toolbar: the labels are only for screen readers (each select's tooltip names it).
  compact?: boolean
  onChange: (choice: RunChoice) => void
}) {
  const provider = providers.find((item) => item.id === choice.providerId)
  const withDefault = (list: Option[]) =>
    list.length > 0 ? [{ value: '', label: 'Default' }, ...list] : []

  return (
    // On a phone, the three side by side in one row, not three rows.
    <div className="grid w-full min-w-0 grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap">
      <Picker
        label="Provider"
        hideLabel={compact}
        icon={<ProviderIcon icon={provider?.icon ?? 'claude'} className="size-4 shrink-0" />}
        value={choice.providerId}
        options={providers.map((item) => ({ value: item.id, label: item.name }))}
        placeholder="No providers"
        onChange={(providerId) => onChange({ providerId, model: '', effort: '' })}
        className="sm:w-36 lg:w-48"
      />
      <Picker
        label="Model"
        hideLabel={compact}
        icon={<Icon className="size-4 text-muted">{cubeShapes}</Icon>}
        value={choice.model}
        options={withDefault(options?.models ?? [])}
        placeholder={loading ? 'Loading…' : 'Default'}
        onChange={(model) => onChange({ ...choice, model })}
        className="sm:w-32 lg:w-44"
      />
      <Picker
        label="Effort"
        hideLabel={compact}
        icon={
          <Icon className="size-4 text-muted">
            <path d={barChartPath} />
          </Icon>
        }
        value={choice.effort}
        options={withDefault(options?.efforts ?? [])}
        placeholder={loading ? 'Loading…' : 'Default'}
        onChange={(effort) => onChange({ ...choice, effort })}
        className="sm:w-28 lg:w-36"
      />
    </div>
  )
}
