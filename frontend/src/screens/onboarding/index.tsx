import Finish from './Finish'
import Providers from './Providers'
import Welcome from './Welcome'
import Workspace from './Workspace'
import { useWizard, WizardProvider } from './wizard'

function Steps() {
  const { step } = useWizard()

  return (
    <>
      {step === 0 && <Welcome />}
      {step === 1 && <Workspace />}
      {step === 2 && <Providers />}
      {step === 3 && <Finish />}
    </>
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
