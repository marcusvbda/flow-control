import { useQuery } from '@tanstack/react-query'
import { api } from './backend'

// Whether the terminal of the user knows this command. The backend asks the shell of the user,
// which can take a second, so each alias is checked on its own and the result is cached.
export function useAliasCheck(alias: string) {
  return useQuery({
    queryKey: ['alias-check', alias],
    queryFn: () =>
      api<{ works: boolean }>(`/api/system/check-alias?alias=${encodeURIComponent(alias)}`),
    select: (result) => result.works,
    staleTime: 60_000,
  })
}
