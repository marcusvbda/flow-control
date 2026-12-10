import { useId } from 'react'
import Icon, { searchShapes } from './Icon'

export default function SearchInput({
  value,
  onChange,
  placeholder,
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}) {
  const id = useId()

  return (
    <div
      className={`flex items-center gap-3 rounded-lg border border-line bg-surface/60 px-4 focus-within:border-brand ${className}`}
    >
      <Icon className="size-5 shrink-0 text-muted">{searchShapes}</Icon>
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent py-3 text-lg outline-none placeholder:text-muted"
      />
    </div>
  )
}
