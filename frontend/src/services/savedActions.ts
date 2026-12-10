import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, apiJson } from './backend'

// Instructions that the user wrote, to run on any project.
export interface SavedAction {
  // The name of its file, without ".md". It is also its name.
  id: string
  name: string
  // Markdown.
  content: string
  updatedAt: string
}

export interface SavedActionFields {
  name: string
  content: string
}

const key = ['saved-actions'] as const
const url = '/api/actions'

export function useSavedActions() {
  return useQuery({ queryKey: key, queryFn: () => api<SavedAction[]>(url) })
}

// Creates an action, or changes the one with "id". The list is loaded again, so it shows it.
export function useSaveAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, fields }: { id?: string; fields: SavedActionFields }) =>
      id
        ? apiJson<SavedAction>(`${url}/${encodeURIComponent(id)}`, 'PUT', fields)
        : apiJson<SavedAction>(url, 'POST', fields),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useDeleteAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api<void>(`${url}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}
