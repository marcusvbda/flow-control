import { useQuery } from '@tanstack/react-query'
import type { ProviderIconId } from '../components/providerIcons'
import { api } from './backend'

// Key of the query with the saved settings. Invalidating it makes the app load them again.
export const bootstrapKey = ['system-bootstrap'] as const

export interface SavedProvider {
  id: string
  name: string
  // The terminal command that runs the provider.
  alias: string
  icon: ProviderIconId
}

interface Bootstrap {
  workspaceDir?: string
  providers?: SavedProvider[]
}

// The saved settings. The app loads them at startup, so the screens get the cached value.
export function useBootstrap() {
  return useQuery({
    queryKey: bootstrapKey,
    queryFn: () => api<Bootstrap>('/api/system/bootstrap'),
  })
}
