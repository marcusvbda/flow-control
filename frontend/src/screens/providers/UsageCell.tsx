import ProgressFill from '../../components/ProgressFill'
import type { SavedProvider } from '../../services/bootstrap'
import {
  availablePercent,
  availabilityTone,
  formatReset,
  useProviderUsage,
  windowLabel,
  type Limit,
  type Tokens,
} from '../../services/usage'

// Color of the bar: it warns when little of the plan is left.
const barColors = { ok: 'bg-emerald-400', warning: 'bg-amber-400', low: 'bg-red-500' }

// 950 -> "950", 144000 -> "144k", 7750068 -> "7.8M"
function formatTokens(tokens: number) {
  if (tokens >= 1_000_000) return `${Number((tokens / 1_000_000).toFixed(1))}M`
  if (tokens >= 1_000) return `${Number((tokens / 1_000).toFixed(1))}k`
  return String(tokens)
}

// The tokens are not what the column is about, but they help to check the numbers.
function tokensDetails(tokens: Tokens, days: number) {
  const total = tokens.input + tokens.output + tokens.cacheCreation
  return [
    `Tokens in the last ${days} days: ${formatTokens(total)}`,
    `Input: ${tokens.input.toLocaleString()}`,
    `Output: ${tokens.output.toLocaleString()}`,
    `Cache written: ${tokens.cacheCreation.toLocaleString()}`,
    `Cache read (not counted): ${tokens.cacheRead.toLocaleString()}`,
  ].join('\n')
}

// One line: window, bar, what is available and when it renews.
function LimitRow({ limit }: { limit: Limit }) {
  const available = availablePercent(limit)
  const label = windowLabel(limit.windowMinutes)
  return (
    <div
      title={`${available}% available · resets in ${formatReset(limit.resetsAt)}`}
      className="flex flex-wrap items-center gap-x-2 text-sm"
    >
      <span className="w-11 shrink-0 text-muted">{label}</span>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={available}
        aria-label={`${label} plan available`}
        className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-line"
      >
        <ProgressFill percent={available} className={barColors[availabilityTone(available)]} />
      </div>
      <span className="w-10 shrink-0 text-right font-semibold">{available}%</span>
      <span className="text-muted">{formatReset(limit.resetsAt)}</span>
    </div>
  )
}

// How much of the plan of one provider is still available, when the tool says it.
export default function UsageCell({ provider }: { provider: SavedProvider }) {
  const { data, isPending, isError } = useProviderUsage(provider)

  if (isPending) {
    return (
      <span
        role="status"
        aria-label="Loading usage"
        className="block h-9 w-52 animate-pulse rounded bg-line"
      />
    )
  }
  if (isError || !data.supported) {
    return (
      <span
        title={isError ? 'Could not read the usage.' : 'This provider does not report its usage.'}
        className="text-muted"
      >
        —
      </span>
    )
  }

  const details = data.tokens ? tokensDetails(data.tokens, data.windowDays) : undefined

  if (data.limits.length === 0) {
    return (
      <span
        title={details ? `No plan limit reported\n\n${details}` : undefined}
        className="text-muted"
      >
        —
      </span>
    )
  }

  return (
    <div title={details} className="flex flex-col gap-1.5">
      {data.limits.map((limit) => (
        <LimitRow key={limit.windowMinutes} limit={limit} />
      ))}
    </div>
  )
}
