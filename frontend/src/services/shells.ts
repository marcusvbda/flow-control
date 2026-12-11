import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useShellDock } from '../stores/shells'
import { useToastStore } from '../stores/toast'
import { api, apiJson } from './backend'

// A terminal that the user opened. It lives while the app is open.
export interface Shell {
  id: string
  title: string
  // What it was opened for: one of the two, the other is empty.
  projectId: string
  providerId: string
  // The shell ended (such as with "exit"): what it printed is still there, until it is closed.
  ended: boolean
}

export const SHELL_TITLE_LENGTH = 40

const shellsKey = ['shells']

export function useShells() {
  return useQuery({
    queryKey: shellsKey,
    queryFn: () => api<Shell[]>('/api/shells'),
    // To know when one ends.
    refetchInterval: (query) => (query.state.data?.length ? 3000 : false),
  })
}

// Changes the list in the cache at once, with no older answer coming after.
function useShellList() {
  const queryClient = useQueryClient()
  return async (change: (shells: Shell[]) => Shell[]) => {
    await queryClient.cancelQueries({ queryKey: shellsKey })
    queryClient.setQueryData<Shell[]>(shellsKey, (shells = []) => change(shells))
  }
}

function useShellError() {
  const showToast = useToastStore((state) => state.show)
  return (title: string) => (error: Error) =>
    showToast({ tone: 'error', title, description: error.message })
}

// A terminal in the folder of a project, or one that runs an AI provider.
export type ShellTarget = { projectId: string } | { providerId: string }

// Opens a terminal, and shows it.
export function useOpenShell() {
  const update = useShellList()
  const onError = useShellError()
  return useMutation({
    mutationFn: (target: ShellTarget) => apiJson<Shell>('/api/shells', 'POST', target),
    onSuccess: async (opened) => {
      await update((shells) => [...shells.filter((shell) => shell.id !== opened.id), opened])
      useShellDock.getState().show(opened.id)
    },
    onError: onError('Could not open the terminal'),
  })
}

export function useRenameShell() {
  const update = useShellList()
  const onError = useShellError()
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      apiJson<Shell>(`/api/shells/${id}`, 'PATCH', { title }),
    onSuccess: (renamed) =>
      update((shells) => shells.map((shell) => (shell.id === renamed.id ? renamed : shell))),
    onError: onError('Could not rename the terminal'),
  })
}

export function useCloseShell() {
  const update = useShellList()
  const onError = useShellError()
  return useMutation({
    mutationFn: (id: string) => api<void>(`/api/shells/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => update((shells) => shells.filter((shell) => shell.id !== id)),
    onError: onError('Could not close the terminal'),
  })
}
