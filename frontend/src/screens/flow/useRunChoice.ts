import type { SavedProvider } from '../../services/bootstrap'
import { useRunOptions, type RunChoice } from '../../services/runOptions'

// What can really be run from a wanted choice: a provider that stopped working gives way to
// another one, and a model or effort that its installed version does not offer goes back to the
// default. Also gives the options of that provider.
export function useRunChoice(wanted: RunChoice | null | undefined, working: SavedProvider[]) {
  const providerId = working.some((item) => item.id === wanted?.providerId)
    ? (wanted?.providerId ?? '')
    : (working[0]?.id ?? '')
  const { data: options, isPending: loading } = useRunOptions(providerId)
  const sameProvider = wanted?.providerId === providerId
  const keep = (value: string | undefined, list: { value: string }[] | undefined) =>
    sameProvider && value && (!list || list.some((item) => item.value === value)) ? value : ''
  const choice: RunChoice = {
    providerId,
    model: keep(wanted?.model, options?.models),
    effort: keep(wanted?.effort, options?.efforts),
  }
  return { choice, options, loading }
}
