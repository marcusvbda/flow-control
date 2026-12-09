import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, apiJson } from './backend'
import { bootstrapKey } from './bootstrap'

export interface ProjectFields {
  name: string
  description: string
  path: string
}

// Every call answers with the new settings, which replace the ones in the cache, so every
// screen shows the change at once.
function useSettingsMutation<V>(fn: (variables: V) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (settings) => queryClient.setQueryData(bootstrapKey, settings),
  })
}

// Creates a project, or changes the one with "id".
export function useSaveProject() {
  return useSettingsMutation(({ id, fields }: { id?: string; fields: ProjectFields }) =>
    id
      ? apiJson(`/api/projects/${encodeURIComponent(id)}`, 'PUT', fields)
      : apiJson('/api/projects', 'POST', fields),
  )
}

// Removes the project from FlowControl. Its folders stay on the disk.
export function useDeleteProject() {
  return useSettingsMutation((id: string) =>
    api(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  )
}
