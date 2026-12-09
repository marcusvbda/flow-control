import Stepper from '../../components/Stepper'
import Finish from './Finish'
import Providers from './Providers'
import Welcome from './Welcome'
import Workspace from './Workspace'
import { useWizard, WizardProvider } from './wizard'

function Steps() {
  const { step } = useWizard()

  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-10 text-white sm:px-8 short:py-4">
      <Stepper current={step} />

      {step === 0 && <Welcome />}
      {step === 1 && <Workspace />}
      {step === 2 && <Providers />}
      {step === 3 && <Finish />}
    </main>
  )
}

// Onboarding flow: the provider keeps the state of the wizard across its steps.
export default function Onboarding() {
  return (
    <WizardProvider>
      <Steps />
    </WizardProvider>
  )
}
