import type { ReactNode } from 'react'
import Button from '../../components/Button'
import Icon, { folderPath, layersShapes } from '../../components/Icon'
import { exampleProject, exampleProviders } from './example'
import StepLayout from './StepLayout'
import { useWizard } from './wizard'

const chipClass = 'rounded-md border border-brand/40 bg-brand/15 px-2.5 py-1 font-mono text-brand'

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t border-line py-4 first:border-t-0 sm:grid-cols-[auto_9rem_1fr]">
      <Icon className="size-6 text-brand">{icon}</Icon>
      <h3 className="font-semibold">{label}</h3>
      <div className="col-span-2 sm:col-span-1">{children}</div>
    </div>
  )
}

export default function Finish() {
  const { back, data } = useWizard()

  return (
    <StepLayout
      icon={<path d="m5 12 5 5 9-10" />}
      title={
        <>
          You're <span className="text-brand">all set!</span>
        </>
      }
      subtitle="Your FlowControl environment is ready to use."
      footer={
        <>
          <Button variant="secondary" onClick={back} className="px-6">
            <Icon>
              <path d="M19 12H5m6-6-6 6 6 6" />
            </Icon>
            Back
          </Button>
          {/* No action yet: the app does not save the setup. */}
          <Button className="px-6">
            <Icon>
              <path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1ZM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2ZM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
            </Icon>
            Open FlowControl
            <Icon>
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </Icon>
          </Button>
        </>
      }
    >
      <section className="w-full max-w-3xl rounded-xl border border-brand/40 bg-surface px-6 pt-5 pb-2">
        <h2 className="flex items-center gap-3 text-lg font-semibold">
          <Icon className="size-6 text-brand">{layersShapes}</Icon>
          Setup summary
        </h2>

        <div className="mt-2">
          <Row icon={<path d={folderPath} />} label="Workspace">
            <code className="rounded-md border border-muted/50 px-2.5 py-1 font-mono text-sm break-all">
              {data.workspaceDir}
            </code>
          </Row>
          <Row icon={<path d={folderPath} />} label="Project">
            <p className="font-medium">{exampleProject.name}</p>
            <p className="mt-1 text-muted">{exampleProject.description}</p>
          </Row>
          <Row icon={<path d="m4 7 5 5-5 5M12 18h8" />} label="AI Providers">
            <ul className="flex flex-wrap gap-3">
              {exampleProviders.map((provider) => (
                <li key={provider.alias}>
                  <code className={chipClass}>{provider.alias}</code>
                </li>
              ))}
            </ul>
          </Row>
        </div>
      </section>
    </StepLayout>
  )
}
