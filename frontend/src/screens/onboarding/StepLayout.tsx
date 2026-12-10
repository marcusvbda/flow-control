import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import Icon from '../../components/Icon'
import Stepper from '../../components/Stepper'
import { useWizard } from './wizard'

// Shared by every onboarding step, so that the width and the position of the icon, title and
// subtitle never change from one step to the next. The step only provides its own content.
// The stepper stays fixed at the top and the footer (back/next buttons) at the bottom of the
// screen: only the content in the middle scrolls, when it does not fit.
export default function StepLayout({
  icon,
  title,
  subtitle,
  children,
  footer,
}: {
  icon: ReactNode
  title: ReactNode
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  const { step } = useWizard()

  return (
    <main className="flex h-dvh flex-col text-white">
      <div className="flex shrink-0 justify-center px-4 pt-10 sm:px-8 short:pt-4">
        <Stepper current={step} />
      </div>

      <div className="scroll-minimal min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mx-auto flex min-h-full w-full max-w-6xl flex-col py-8 short:py-4"
        >
          <header className="flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-2xl bg-brand/15 text-brand short:size-14">
              <Icon className="size-10 short:size-7">{icon}</Icon>
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl short:mt-2">
              {title}
            </h1>
            <p className="mt-2 text-base text-balance text-muted sm:text-lg">{subtitle}</p>
          </header>

          <div className="mt-8 flex flex-1 flex-col items-center gap-8 short:mt-4 short:gap-5">
            {children}
          </div>
        </motion.div>
      </div>

      {footer && (
        <footer className="shrink-0 border-t border-line px-4 sm:px-8">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between py-6 short:py-3">
            {footer}
          </div>
        </footer>
      )}
    </main>
  )
}
