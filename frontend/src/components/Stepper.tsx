import Icon from './Icon'

const steps = ['Welcome', 'Workspace', 'Providers', 'Finish']

// Progress of the onboarding. "current" is the index of the active step.
export default function Stepper({ current }: { current: number }) {
  return (
    <ol className="grid w-full max-w-2xl grid-cols-4">
      {steps.map((label, index) => {
        const active = index === current
        const done = index < current
        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className="relative flex flex-col items-center gap-2"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-4 right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-px sm:right-[calc(50%+2rem)] sm:left-[calc(-50%+2rem)] ${
                  index <= current ? 'bg-brand' : 'bg-line'
                }`}
              />
            )}
            <span
              className={`flex size-8 items-center justify-center rounded-full border text-sm font-medium ${
                active
                  ? 'border-brand bg-brand text-on-brand'
                  : done
                    ? 'border-brand bg-brand/20 text-white'
                    : 'border-muted/50 text-muted'
              }`}
            >
              {done ? (
                <Icon className="size-4">
                  <path d="m5 12 5 5 9-10" />
                </Icon>
              ) : (
                index + 1
              )}
              {done && <span className="sr-only">(completed)</span>}
            </span>
            <span className={`text-xs sm:text-sm ${active || done ? 'text-brand-soft' : 'text-muted'}`}>
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
