import ProgressFill from '../../components/ProgressFill'
import { formatTokens } from './mock'

// "72% (144k / 200k)" and a thin bar below it.
export default function UsageBar({ used, limit }: { used: number; limit: number }) {
  const percent = Math.round((used / limit) * 100)

  return (
    <div className="w-44">
      <p>
        <span className="font-semibold">{percent}%</span>{' '}
        <span className="text-muted">
          ({formatTokens(used)} / {formatTokens(limit)})
        </span>
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="Usage"
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <ProgressFill percent={percent} />
      </div>
    </div>
  )
}
