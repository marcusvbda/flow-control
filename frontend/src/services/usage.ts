import { useQuery } from '@tanstack/react-query'
import { api } from './backend'
import type { SavedProvider } from './bootstrap'

export interface Tokens {
  input: number
  output: number
  cacheCreation: number
  cacheRead: number
}

// How much of one window of the plan was used (a plan can have more than one).
export interface Limit {
  windowMinutes: number
  usedPercent: number
  // Unix time, in seconds.
  resetsAt: number
}

export interface Usage {
  // False for the providers that do not keep their usage on this machine.
  supported: boolean
  windowDays: number
  tokens: Tokens | null
  limits: Limit[]
}

export const usageKey = ['provider-usage'] as const

// The usage of a provider. The backend reads the files of the tool, which takes a few seconds, so
// each provider asks for its own and the result is cached.
export function useProviderUsage(provider: SavedProvider) {
  return useQuery({
    queryKey: [...usageKey, provider.id, provider.alias, provider.icon],
    queryFn: () => api<Usage>(`/api/system/providers/${encodeURIComponent(provider.id)}/usage`),
    staleTime: 60_000,
    // The plan is used while the app stays open, so the numbers are read again from time to
    // time (only while the window is visible). Each read runs the tool once, so not too often.
    refetchInterval: 5 * 60_000,
  })
}

// What is left of a window of the plan, from 0 to 100.
export function availablePercent(limit: Limit) {
  return Math.max(0, 100 - Math.round(limit.usedPercent))
}

// How worried to be about what is left.
export function availabilityTone(available: number) {
  if (available <= 10) return 'low'
  if (available <= 30) return 'warning'
  return 'ok'
}

// 300 -> "5h", 10080 -> "Week", 43200 -> "Month"
export function windowLabel(minutes: number) {
  if (minutes === 10080) return 'Week'
  if (minutes >= 43200 && minutes <= 44640) return 'Month'
  if (minutes < 2880) return `${Math.round(minutes / 60)}h`
  return `${Math.round(minutes / 1440)}d`
}

// Time until the window renews: "<1h", "5h", "6d".
export function formatReset(resetsAt: number) {
  const minutes = Math.max(0, (resetsAt * 1000 - Date.now()) / 60_000)
  if (minutes < 60) return '<1h'
  if (minutes < 1440) return `${Math.round(minutes / 60)}h`
  return `${Math.round(minutes / 1440)}d`
}
