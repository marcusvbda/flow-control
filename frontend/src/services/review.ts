import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToastStore } from '../stores/toast'
import { api, apiJson } from './backend'
import type { Flow } from './flows'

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

// How many files of a review that is still to be approved were not marked as viewed. It is asked
// again every moment while something runs in the flow.
export function useUnviewed(projectId: string, flowId: string, enabled: boolean, running: boolean) {
  return useQuery({
    queryKey: [...reviewKey(projectId, flowId), 'unviewed'],
    queryFn: () => api<number>(`${reviewUrl(projectId, flowId)}/unviewed`),
    enabled,
    refetchInterval: running ? 3000 : false,
    refetchOnMount: 'always',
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

// Marks files as viewed, or not: one or many at once.
export function useMarkReviewed(projectId: string, flowId: string) {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: ({ files, reviewed }: { files: ReviewFile[]; reviewed: boolean }) =>
      apiJson<Review>(`${reviewUrl(projectId, flowId)}/viewed`, 'PUT', {
        files: files.map(({ path, version }) => ({ path, version })),
        reviewed,
      }),
    onSuccess: (review) => queryClient.setQueryData(reviewKey(projectId, flowId), review),
    onError: (error) => {
      showToast({ tone: 'error', title: 'Could not mark the files', description: error.message })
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

// A change asked for in the review, which may be about some files.
export interface ChangeRequest {
  text: string
  files: string[]
}

// Adds to the plan a wave that does the changes: the tasks of the flow are no longer all done.
export function useAddChanges(projectId: string, flowId: string) {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: (changes: { requests: ChangeRequest[]; validation: boolean }) =>
      apiJson<Flow>(`${reviewUrl(projectId, flowId)}/changes`, 'POST', changes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['flows', projectId] })
      return queryClient.invalidateQueries({ queryKey: reviewKey(projectId, flowId) })
    },
    onError: (error) =>
      showToast({ tone: 'error', title: 'Could not add the changes', description: error.message }),
  })
}
