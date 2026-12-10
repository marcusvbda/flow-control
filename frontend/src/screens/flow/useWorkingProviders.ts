import { useQueries } from '@tanstack/react-query'
import { aliasCheckOptions } from '../../services/aliasCheck'
import { useBootstrap } from '../../services/bootstrap'

// Only the providers whose command works (the green dot) can run something.
export function useWorkingProviders() {
  const { data: settings } = useBootstrap()
  const providers = settings?.providers ?? []
  const checks = useQueries({
    queries: providers.map((provider) => aliasCheckOptions(provider.alias)),
  })
  const working = providers.filter((_, index) => checks[index].data === true)
  const checking = checks.some((check) => check.isFetching) && working.length === 0
  return { providers, working, checking, lastRun: settings?.lastRun }
}
