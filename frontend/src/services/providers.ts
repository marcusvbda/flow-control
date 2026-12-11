import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiJson } from './backend'
import { bootstrapKey, type SavedProvider } from './bootstrap'

// Saves the whole list of providers. The backend answers with the new settings, which replace
// the ones in the cache, so every screen shows the change at once.
export function useSaveProviders() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (providers: SavedProvider[]) =>
      apiJson('/api/system/providers', 'PUT', { providers }),
    onSuccess: (settings) => queryClient.setQueryData(bootstrapKey, settings),
  })
}
