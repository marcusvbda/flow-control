import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToastStore } from '../stores/toast'
import { api, apiJson } from './backend'

export interface ReviewFile {
  path: string
  status: 'added' | 'modified' | 'deleted'
  additions: number
  deletions: number
  binary: boolean
  reviewed: boolean
  // Which version of the file this is: a new one means that it changed again.
  version: string
}

// The code review of a flow: what its runs changed.
export interface Review {
  files: ReviewFile[]
  approved: boolean
  // A run of the flow is going on.
  busy: boolean
  // Something to tell about the files, such as why they could not be followed.
  notice: string
}

export interface DiffLine {
  type: 'add' | 'del' | 'context' | 'gap'
  number: number | null
  text: string
}

export interface FileDiff {
  path: string
  lines: DiffLine[]
  binary: boolean
  truncated: boolean
}

const reviewKey = (projectId: string, flowId: string) => ['review', projectId, flowId] as const
const reviewUrl = (projectId: string, flowId: string) =>
  `/api/projects/${encodeURIComponent(projectId)}/flows/${encodeURIComponent(flowId)}/review`

// While a run of the flow goes on, the changes are asked again every moment.
export function useReview(projectId: string, flowId: string) {
  return useQuery({
    queryKey: reviewKey(projectId, flowId),
    queryFn: () => api<Review>(reviewUrl(projectId, flowId)),
    refetchInterval: (query) => (query.state.data?.busy ? 3000 : false),
  })
}

export function useFileDiff(projectId: string, flowId: string, file: ReviewFile | undefined) {
  return useQuery({
    // "version" is in the key, so that a file that changed again is read again.
    queryKey: ['review-file', projectId, flowId, file?.path, file?.version],
    queryFn: () =>
      api<FileDiff>(
        `${reviewUrl(projectId, flowId)}/file?path=${encodeURIComponent(file?.path ?? '')}`,
      ),
    enabled: file !== undefined,
    placeholderData: keepPreviousData,
    retry: false,
  })
}

export function useMarkReviewed(projectId: string, flowId: string) {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: (mark: { path: string; version: string; reviewed: boolean }) =>
      apiJson<Review>(`${reviewUrl(projectId, flowId)}/file`, 'PUT', mark),
    onSuccess: (review) => queryClient.setQueryData(reviewKey(projectId, flowId), review),
    onError: (error) => {
      showToast({ tone: 'error', title: 'Could not mark the file', description: error.message })
      return queryClient.invalidateQueries({ queryKey: reviewKey(projectId, flowId) })
    },
  })
}

export function useApproveChanges(projectId: string, flowId: string) {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: () =>
      apiJson<Review>(`${reviewUrl(projectId, flowId)}/approval`, 'POST', undefined),
    onSuccess: (review) => {
      queryClient.setQueryData(reviewKey(projectId, flowId), review)
      return queryClient.invalidateQueries({ queryKey: ['flows', projectId] })
    },
    onError: (error) => {
      showToast({ tone: 'error', title: 'Could not approve', description: error.message })
      return queryClient.invalidateQueries({ queryKey: reviewKey(projectId, flowId) })
    },
  })
}
