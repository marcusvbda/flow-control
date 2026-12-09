import { useState } from 'react'
import Stepper from '../../components/Stepper'
import Finish from './Finish'
import Providers from './Providers'
import Welcome from './Welcome'
import Workspace from './Workspace'

// Onboarding flow: shows the stepper and the screen of the current step.
export default function Onboarding() {
  const [step, setStep] = useState(0)

  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-8 text-white sm:px-8 short:py-4">
      <Stepper current={step} />

      {step === 0 && <Welcome onNext={() => setStep(1)} />}
      {step === 1 && <Workspace onBack={() => setStep(0)} onNext={() => setStep(2)} />}
      {step === 2 && <Providers onBack={() => setStep(1)} onNext={() => setStep(3)} />}
      {step === 3 && <Finish onBack={() => setStep(2)} />}
    </main>
  )
}
