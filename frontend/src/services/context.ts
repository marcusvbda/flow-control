import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, apiJson } from './backend'

export interface ContextItem {
  // The name of its file, without ".md". It is also its name.
  id: string
  name: string
  // Markdown.
  content: string
  updatedAt: string
}

export interface ContextItemFields {
  name: string
  content: string
}

const contextKey = (projectId: string) => ['context', projectId] as const
const contextUrl = (projectId: string) => `/api/projects/${encodeURIComponent(projectId)}/context`

export function useContextItems(projectId: string) {
  return useQuery({
    queryKey: contextKey(projectId),
    queryFn: () => api<ContextItem[]>(contextUrl(projectId)),
  })
}

// Creates an item, or changes the one with "id". The list is loaded again, so it shows the change.
export function useSaveContextItem(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, fields }: { id?: string; fields: ContextItemFields }) =>
      id
        ? apiJson<ContextItem>(`${contextUrl(projectId)}/${encodeURIComponent(id)}`, 'PUT', fields)
        : apiJson<ContextItem>(contextUrl(projectId), 'POST', fields),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contextKey(projectId) }),
  })
}

// Deletes the item and its file.
export function useDeleteContextItem(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api<void>(`${contextUrl(projectId)}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contextKey(projectId) }),
  })
}
