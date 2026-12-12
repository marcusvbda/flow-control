import Button from './Button'
import Icon, { warningShapes } from './Icon'

// Shown when the settings cannot be read. Without this the app would look new (the onboarding),
// and finishing it would write over what the user already has.
export default function BackendError({
  message,
  retrying,
  onRetry,
}: {
  message: string
  retrying: boolean
  onRetry: () => void
}) {
  return (
    <main className="flex min-h-dvh animate-rise flex-col items-center justify-center gap-4 px-6 text-center text-ink">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
        <Icon className="size-8">{warningShapes}</Icon>
      </span>
      <h1 className="text-2xl font-bold tracking-tight">Could not load your settings</h1>
      <p role="alert" className="max-w-md text-muted">
        Your projects and providers are safe. Close the app completely and start it again.
      </p>
      <p className="max-w-md text-sm wrap-break-word text-muted/70">Details: {message}</p>
      <Button onClick={onRetry} disabled={retrying} className="mt-2">
        {retrying ? 'Trying...' : 'Try again'}
      </Button>
    </main>
  )
}
