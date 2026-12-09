import { useQuery } from '@tanstack/react-query'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { api } from '../../services/backend'
import { stepSchemas, type WizardData } from './schemas'

const LAST_STEP = 3

interface Wizard {
  step: number
  data: WizardData
  // The defaults (such as the workspace folder) come from the backend.
  loadingDefaults: boolean
  // Why the current step cannot continue yet, or null when it can.
  stepError: string | null
  update: (patch: Partial<WizardData>) => void
  next: () => void
  back: () => void
}

const WizardContext = createContext<Wizard | null>(null)

// State of the onboarding wizard. Nothing is saved here: that happens in the last step.
export function WizardProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0)
  const [edits, setEdits] = useState<Partial<WizardData>>({})

  const defaults = useQuery({
    queryKey: ['default-workspace-dir'],
    queryFn: () => api<{ path: string | null }>('/api/system/default-workspace-dir'),
    staleTime: Infinity,
  })

  // What the user changed wins over the defaults.
  const data: WizardData = { workspaceDir: defaults.data?.path ?? '', providers: [], ...edits }

  const result = stepSchemas[step]?.safeParse(data)
  const stepError = result && !result.success ? result.error.issues[0].message : null

  const wizard: Wizard = {
    step,
    data,
    loadingDefaults: defaults.isPending,
    stepError,
    update: (patch) => setEdits((current) => ({ ...current, ...patch })),
    next: () => {
      if (stepError) return
      setStep((current) => Math.min(current + 1, LAST_STEP))
    },
    back: () => setStep((current) => Math.max(current - 1, 0)),
  }

  return <WizardContext value={wizard}>{children}</WizardContext>
}

export function useWizard() {
  const wizard = useContext(WizardContext)
  if (!wizard) throw new Error('useWizard must be used inside <WizardProvider>.')
  return wizard
}
