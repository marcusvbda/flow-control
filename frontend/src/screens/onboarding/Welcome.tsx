import BrandName from '../../components/BrandName'
import type { ReactNode } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath, layersShapes } from '../../components/Icon'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

const features: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: 'Organize your work',
    text: 'Use workspaces to separate contexts and areas of focus.',
    icon: <path d={folderPath} />,
  },
  {
    title: 'Run your flows',
    text: 'Create flows and execute tasks with a single click.',
    icon: <path d="M7 4.5v15l12-7.5Z" />,
  },
  {
    title: 'Keep everything in sync',
    text: 'A simple and visual way to control your projects and tasks.',
    icon: layersShapes,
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
      subtitle="Let's set up your environment in a few simple steps."
      footer={
        <Button onClick={next} className="ml-auto px-6">
          Get Started
          <Icon>
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </Icon>
        </Button>
      }
    >
      <ul className="grid w-full max-w-sm gap-4 md:max-w-none md:grid-cols-3 md:gap-5">
        {features.map((feature) => (
          <li key={feature.title} className="rounded-xl border border-line bg-surface p-5 lg:p-6">
            <Icon className="size-7 text-brand">{feature.icon}</Icon>
            <h2 className="mt-3 font-semibold">{feature.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{feature.text}</p>
          </li>
        ))}
      </ul>
    </StepLayout>
  )
}
