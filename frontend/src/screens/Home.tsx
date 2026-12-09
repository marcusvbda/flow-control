import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '../components/Button'
import { api } from '../services/backend'
import { bootstrapKey } from '../services/bootstrap'
import { useBackendStore } from '../stores/backend'

export default function Home() {
  const token = useBackendStore((state) => state.token)
  const queryClient = useQueryClient()

  // TEMPORARY, while the onboarding is being tested: erases the settings, so that the app shows
  // the onboarding again.
  const reset = useMutation({
    mutationFn: () => api('/api/system/reset-settings', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bootstrapKey }),
  })

  return (
    <>
      <h1>FlowControl</h1>
      <p>
        Token: <code>{token ?? 'none'}</code>
      </p>

      <div className="flex justify-center py-10">
        <Button
          variant="secondary"
          onClick={() => reset.mutate()}
          disabled={reset.isPending}
          className="px-6"
        >
          {reset.isPending ? 'Resetting...' : 'Reset settings'}
        </Button>
      </div>
    </>
  )
}
