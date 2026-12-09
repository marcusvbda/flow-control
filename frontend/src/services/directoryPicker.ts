import { useMutation } from '@tanstack/react-query'
import { apiJson } from './backend'

// Opens the native folder picker, which is shown by the backend. "onPick" receives the chosen
// path; nothing happens when the user cancels the picker (the path is null).
export function useDirectoryPicker(initial: string, onPick: (path: string) => void) {
  return useMutation({
    mutationFn: () =>
      apiJson<{ path: string | null }>('/api/system/pick-directory', 'POST', {
        initial: initial || null,
      }),
    onSuccess: ({ path }) => {
      if (path) onPick(path)
    },
  })
}
