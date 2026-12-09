import type { ReactNode } from 'react'
import Icon from '../../components/Icon'

// Shared by every onboarding step, so that the width and the position of the icon, title and
// subtitle never change from one step to the next. The step only provides its own content.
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
  return (
    <div className="flex w-full max-w-6xl flex-1 flex-col pt-8 short:pt-4">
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

      {footer && (
        <footer className="mt-8 flex items-center justify-between border-t border-line pt-6 short:mt-4 short:pt-4">
          {footer}
        </footer>
      )}
    </div>
  )
}
