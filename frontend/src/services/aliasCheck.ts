import { queryOptions, useQuery } from '@tanstack/react-query'
import type { Status } from '../components/StatusDot'
import { api } from './backend'

// Whether the terminal of the user knows this command. The backend asks the shell of the user,
// which can take a second, so each alias is checked on its own and the result is cached.
export function aliasCheckOptions(alias: string) {
  return queryOptions({
    queryKey: ['alias-check', alias],
    queryFn: () =>
      api<{ works: boolean }>(`/api/system/check-alias?alias=${encodeURIComponent(alias)}`),
    select: (result) => result.works,
    staleTime: 60_000,
  })
}

export function useAliasCheck(alias: string) {
  return useQuery(aliasCheckOptions(alias))
}

// The state to show for a check: pending while the shell is being asked.
export function aliasStatus(works: boolean | undefined, isFetching: boolean): Status {
  if (isFetching) return 'pending'
  return works ? 'ok' : 'error'
}
