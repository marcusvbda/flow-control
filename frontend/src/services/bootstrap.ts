import { useQuery } from '@tanstack/react-query'
import { api } from './backend'

// Key of the query with the saved settings. Invalidating it makes the app load them again.
export const bootstrapKey = ['system-bootstrap'] as const

interface Bootstrap {
  workspaceDir?: string
}

// The saved settings. The app loads them at startup, so the screens get the cached value.
export function useBootstrap() {
  return useQuery({
    queryKey: bootstrapKey,
    queryFn: () => api<Bootstrap>('/api/system/bootstrap'),
  })
}
