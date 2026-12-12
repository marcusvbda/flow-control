import type { CSSProperties } from 'react'
import BrandName from '../../components/BrandName'
import Button from '../../components/Button'
import Icon, { arrowRightPath, layersShapes } from '../../components/Icon'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

// What a flow is, in the order the user will live it: the app's real cycle, numbered in mono as
// the waves of a plan are (DESIGN.md, identity).
const cycle = [
  {
    title: 'Describe',
    text: 'Write what you want built in a project: a bug, a feature, a refactor. That is a flow.',
  },
  {
    title: 'Plan',
    text: 'Your AI reads the code and the project notes, and splits the work into waves of tasks.',
  },
  {
    title: 'Approve and run',
    text: 'Nothing runs until you approve the plan. Each task runs in a terminal you can watch.',
  },
  {
    title: 'Review',
    text: 'Read every changed file before you mark the flow done, or ask for changes.',
  },
]

export default function Welcome() {
  const { next } = useWizard()

  return (
    <StepLayout
      icon={layersShapes}
      title={
        <>
          Welcome to <BrandName />
        </>
      }
      subtitle="Plan and run work on your code with the Claude Code or Codex you already use."
      footer={
        <Button onClick={next} className="ml-auto">
          Set up VibeFlow
          <Icon>
            <path d={arrowRightPath} />
          </Icon>
        </Button>
      }
    >
      <ol className="stagger grid w-full max-w-sm gap-3 md:max-w-none md:grid-cols-4">
        {cycle.map((step, index) => (
          <li
            key={step.title}
            style={{ '--i': index } as CSSProperties}
            className="relative rounded-2xl border border-line bg-surface p-5"
          >
            <span className="font-mono text-xs font-medium text-brand-soft">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h2 className="mt-2 font-semibold text-ink">{step.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="text-center text-sm text-muted">
        Setting up takes a minute: a folder for VibeFlow's files, and the AI command of your
        terminal.
      </p>
    </StepLayout>
  )
}
