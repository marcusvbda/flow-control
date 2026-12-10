import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiJson, api } from './backend'
import { bootstrapKey } from './bootstrap'

export interface Option {
  value: string
  label: string
}

export interface RunOptions {
  models: Option[]
  efforts: Option[]
}

// What the flows run with: the provider, its model and its effort. An empty model or effort means
// that the provider decides.
export interface RunChoice {
  providerId: string
  model: string
  effort: string
}

// The models and effort levels of the installed version of the provider. The backend reads them
// from the command itself, which takes a moment, so they are kept for a while.
export function useRunOptions(providerId: string) {
  return useQuery({
    queryKey: ['run-options', providerId],
    queryFn: () =>
      api<RunOptions>(`/api/system/providers/${encodeURIComponent(providerId)}/run-options`),
    enabled: providerId !== '',
    staleTime: 5 * 60_000,
  })
}

// Keeps the last choice, so the next flow starts with it.
export function useSaveRunChoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (choice: RunChoice) => apiJson('/api/system/run-choice', 'PUT', choice),
    onSuccess: (settings) => queryClient.setQueryData(bootstrapKey, settings),
  })
}
