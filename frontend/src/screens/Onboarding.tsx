import type { ReactNode } from 'react'
import Stepper from '../components/Stepper'

const features: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: 'Organize your work',
    text: 'Use workspaces to separate contexts and areas of focus.',
    icon: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
  },
  {
    title: 'Run your flows',
    text: 'Create flows and execute tasks with a single click.',
    icon: <path d="M7 4.5v15l12-7.5Z" />,
  },
  {
    title: 'Keep everything in sync',
    text: 'A simple and visual way to control your projects and tasks.',
    icon: (
      <>
        <path d="m12 3 9 4.5-9 4.5-9-4.5Z" fill="currentColor" />
        <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
      </>
    ),
  },
]

export default function Onboarding() {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-canvas px-4 py-6 text-white sm:px-8 short:py-4">
      <Stepper current={0} />

      <div className="flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-8 pt-8 short:gap-5 short:pt-4">
        <header className="flex flex-col items-center text-center">
          <img src="/logo.svg" alt="" className="size-16 sm:size-20 short:size-14" />
          <h1 className="mt-4 short:mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Welcome to <span className="text-brand">FlowControl</span>
          </h1>
          <p className="mt-2 text-base text-balance text-muted sm:text-lg">
            Let's set up your environment in a few simple steps.
          </p>
        </header>

        <ul className="grid w-full max-w-sm gap-4 md:max-w-none md:grid-cols-3 md:gap-5">
          {features.map((feature) => (
            <li key={feature.title} className="rounded-xl border border-line bg-surface p-5 lg:p-6">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-7 text-brand"
              >
                {feature.icon}
              </svg>
              <h2 className="mt-3 font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.text}</p>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="flex w-full max-w-sm cursor-pointer items-center justify-center gap-3 rounded-lg bg-brand px-8 py-3 font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
        >
          Get Started
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </main>
  )
}
