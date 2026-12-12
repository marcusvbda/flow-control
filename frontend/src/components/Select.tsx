import {
  Select as Root,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectList,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import type { ReactNode } from 'react'

export interface SelectOption {
  value: string
  label: ReactNode
  disabled?: boolean
}

// A field's value among several. The kit's GlassSelect is clear glass only: its list showed the
// page through it with nothing behind the options (in the top bar), and inside a dialog its button
// bent the page behind the dialog. So this one is solid: the same behaviour (UI SDK: keyboard,
// typeahead, focus, the top layer, positioning, ARIA), on a graphite button and an opaque list
// that rises out of it (DESIGN.md: glass where it reads, solid where it must be read).
export default function Select({
  label,
  hideLabel = false,
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  size = 'md',
  className = '',
}: {
  label: string
  // The label only for screen readers (in a toolbar, where each option's icon says which list it is).
  hideLabel?: boolean
  options: SelectOption[]
  value: string | null
  onValueChange: (value: string | null) => void
  placeholder?: string
  disabled?: boolean
  // md: 40px, the height of the buttons beside it. lg: 48px.
  size?: 'md' | 'lg'
  className?: string
}) {
  return (
    <Root
      value={value}
      onValueChange={(next: unknown) => onValueChange((next as string | null) ?? null)}
      placeholder={placeholder}
      disabled={disabled}
    >
      <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
        <SelectLabel className={hideLabel ? 'sr-only' : 'text-sm font-medium text-ink-2'}>
          {label}
        </SelectLabel>
        <SelectTrigger
          title={label}
          className={`group flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-full border border-line-strong bg-[#1b1e23] pr-3 pl-4 text-sm font-medium text-ink outline-none transition-colors select-none hover:border-white/20 hover:bg-[#1f2328] focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40 data-[popup-open]:border-white/20 ${
            size === 'lg' ? 'h-12' : 'h-10'
          }`}
        >
          <SelectValue className="min-w-0 truncate data-[placeholder]:text-muted" />
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0 text-muted transition-transform duration-200 group-aria-expanded:rotate-180"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </SelectTrigger>
      </div>
      <SelectContent
        sideOffset={6}
        alignItemWithTrigger={false}
        className="z-50 min-w-(--anchor-width) origin-top rounded-2xl border border-line-strong bg-raised p-1.5 text-sm text-ink shadow-[0_16px_48px_rgb(0_0_0/0.5)] outline-none transition-[opacity,scale] duration-150 ease-out-soft data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 motion-reduce:transition-none"
      >
        <SelectList className="scroll-minimal max-h-72 overflow-y-auto outline-none">
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="relative flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2.5 text-ink-2 outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-white/8 data-[highlighted]:text-ink data-[selected]:font-semibold data-[selected]:text-ink"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </Root>
  )
}
