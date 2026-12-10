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

export interface SavedProject {
  // Also the name of its folder of flows inside the workspace.
  id: string
  name: string
  description: string
  // The folder of the project, where its code is.
  path: string
}

interface Bootstrap {
  workspaceDir?: string
  providers?: SavedProvider[]
  projects?: SavedProject[]
  // The provider, model and effort that were chosen last.
  lastRun?: { providerId: string; model: string; effort: string }
}

// The saved settings. The app loads them at startup, so the screens get the cached value.
export function useBootstrap() {
  return useQuery({
    queryKey: bootstrapKey,
    queryFn: () => api<Bootstrap>('/api/system/bootstrap'),
  })
}
