import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToastStore } from '../stores/toast'
import { api, apiJson } from './backend'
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

// Opens a terminal window that runs the alias of the provider.
export function useOpenTerminal() {
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: (providerId: string) =>
      api(`/api/system/providers/${encodeURIComponent(providerId)}/open-terminal`, {
        method: 'POST',
      }),
    onError: (error) =>
      showToast({
        tone: 'error',
        title: 'Could not open the terminal',
        description: error.message,
      }),
  })
}
