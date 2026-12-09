import type { ProviderIconId } from '../../components/providerIcons'

// Mock data, until the backend has the providers' usage and status to show.
export interface ProviderRow {
  id: string
  name: string
  vendor: string
  alias: string
  icon: ProviderIconId
  online: boolean
  // Tokens used and the limit of the plan. Missing when the provider is offline.
  usage?: { used: number; limit: number }
  // Days until the plan renews. Negative when it has already expired.
  renewalDays: number
}

export const providers: ProviderRow[] = [
  {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    alias: 'claude',
    icon: 'claude',
    online: true,
    usage: { used: 144_000, limit: 200_000 },
    renewalDays: 12,
  },
  {
    id: 'claude-work',
    name: 'Claude Work',
    vendor: 'Anthropic',
    alias: 'claude-work',
    icon: 'claude',
    online: true,
    usage: { used: 90_000, limit: 200_000 },
    renewalDays: 18,
  },
  {
    id: 'claude-personal',
    name: 'Claude Personal',
    vendor: 'Anthropic',
    alias: 'claude-personal',
    icon: 'claude',
    online: false,
    renewalDays: -1,
  },
  {
    id: 'codex',
    name: 'Codex',
    vendor: 'OpenAI',
    alias: 'codex',
    icon: 'codex',
    online: true,
    usage: { used: 18_000, limit: 100_000 },
    renewalDays: 26,
  },
]

// 144000 -> "144k", 234800 -> "234.8k"
export function formatTokens(tokens: number) {
  return `${Number((tokens / 1000).toFixed(1))}k`
}
