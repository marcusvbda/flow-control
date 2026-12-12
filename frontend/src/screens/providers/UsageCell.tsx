import ProgressFill from '../../components/ProgressFill'
import Spinner from '../../components/Spinner'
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
      className="flex flex-wrap items-center gap-x-2.5 text-xs tabular-nums"
    >
      <span className="w-10 shrink-0 text-muted">{label}</span>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={available}
        aria-label={`${label} plan available`}
        className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-white/8"
      >
        <ProgressFill percent={available} className={barColors[availabilityTone(available)]} />
      </div>
      <span className="w-9 shrink-0 text-right font-medium text-ink">{available}%</span>
      <span className="text-muted">{formatReset(limit.resetsAt)}</span>
    </div>
  )
}

// How much of the plan of one provider is still available, when the tool says it.
export default function UsageCell({ provider }: { provider: SavedProvider }) {
  const { data, isPending, isError } = useProviderUsage(provider)

  if (isPending) {
    return (
      <span role="status" className="flex items-center gap-2 text-xs text-muted">
        <Spinner className="size-3" />
        Reading usage
      </span>
    )
  }
  if (isError || !data.supported) {
    return (
      <span className="text-xs text-muted">
        {isError ? 'Could not read the usage' : 'Not reported by this provider'}
      </span>
    )
  }

  const details = data.tokens ? tokensDetails(data.tokens, data.windowDays) : undefined

  if (data.limits.length === 0) {
    return (
      <span title={details} className="text-xs text-muted">
        No plan limit reported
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
