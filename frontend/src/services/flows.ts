import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, apiJson } from './backend'

export type TaskStatus = 'todo' | 'doing' | 'done'

export interface Task {
  id: string
  title: string
  tags: string[]
  status: TaskStatus
}

export interface Wave {
  id: string
  title: string
  tasks: Task[]
}

export interface Flow {
  // Also the name of its folder inside the flows folder of the project.
  id: string
  name: string
  // Markdown.
  description: string
  waves: Wave[]
  createdAt: string
  updatedAt: string
}

export interface FlowFields {
  name: string
  description: string
}

const flowsKey = (projectId: string) => ['flows', projectId] as const
const flowKey = (projectId: string, flowId: string) => ['flows', projectId, flowId] as const
const flowsUrl = (projectId: string) => `/api/projects/${encodeURIComponent(projectId)}/flows`

export function useFlows(projectId: string) {
  return useQuery({
    queryKey: flowsKey(projectId),
    queryFn: () => api<Flow[]>(flowsUrl(projectId)),
  })
}

export function useFlow(projectId: string, flowId: string) {
  return useQuery({
    queryKey: flowKey(projectId, flowId),
    queryFn: () => api<Flow>(`${flowsUrl(projectId)}/${encodeURIComponent(flowId)}`),
    enabled: projectId !== '',
    retry: false,
  })
}

// Creates a flow, or changes the one with "id". The list is loaded again, so it shows the change.
export function useSaveFlow(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, fields }: { id?: string; fields: FlowFields }) =>
      id
        ? apiJson<Flow>(`${flowsUrl(projectId)}/${encodeURIComponent(id)}`, 'PUT', fields)
        : apiJson<Flow>(flowsUrl(projectId), 'POST', fields),
    onSuccess: (flow, { id }) => {
      // The folder of a flow has its name, so a new name is a new id.
      if (id && id !== flow.id) queryClient.removeQueries({ queryKey: flowKey(projectId, id) })
      queryClient.setQueryData(flowKey(projectId, flow.id), flow)
      return queryClient.invalidateQueries({ queryKey: flowsKey(projectId), exact: true })
    },
  })
}

// Deletes the flow and its folder.
export function useDeleteFlow(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api<void>(`${flowsUrl(projectId)}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: flowKey(projectId, id) })
      return queryClient.invalidateQueries({ queryKey: flowsKey(projectId), exact: true })
    },
  })
}
