import { useState } from 'react'
import Icon, { checkPath } from './Icon'
import Modal from './Modal'

const shieldPath = 'M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6Zm-3 9 2 2 4-4'

const points = [
  'Runs on your computer',
  'Uses your AI provider, with your sign-in',
  'No VibeFlow server, nothing sent elsewhere',
]

const reasons = [
  {
    title: 'It runs on your computer',
    text: 'The app and its data stay on this machine. There is no VibeFlow server, no VibeFlow account and no telemetry.',
  },
  {
    title: 'Your provider, in your terminal',
    text: 'Each run starts the Claude Code or Codex command that you registered here, in a terminal on this computer, with your own sign-in and plan.',
  },
  {
    title: 'No third-party server besides your AI',
    text: 'The AI provider you choose receives your prompts, your context notes and the code it reads, as when you use it yourself in a terminal. VibeFlow does not send them anywhere else.',
  },
  {
    title: 'Your files stay with you',
    text: 'Flows, plans, context notes, actions and the pictures of the code used in the review are files on this computer. The review never writes to the Git repository of your project.',
  },
  {
    title: 'Code of companies you work for',
    text: 'VibeFlow adds no new third party: what matters is the provider. Make sure the company allows that provider, and the account you use, on its code. The data terms of that account apply.',
  },
  {
    title: 'What the AI can do',
    text: 'Runs use the auto mode of the provider, so it edits files and runs commands with fewer questions. Commands that go online, and the tools you set up in the provider, behave as they do in your terminal. Every run starts only after you confirm it.',
  },
]

// Why it is safe to use the app on private code: the short answer is always in view, and the whole
// one is a click away.
export default function PrivacyNotice() {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-auto">
      {/* The narrow bar has room for the icon only. */}
      <button
        type="button"
        title="Local and private: why it is safe"
        onClick={() => setOpen(true)}
        className="flex w-full cursor-pointer justify-center rounded-lg py-3 text-emerald-400 transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand sm:hidden"
      >
        <Icon className="size-6">
          <path d={shieldPath} />
        </Icon>
        <span className="sr-only">Local and private: why it is safe</span>
      </button>

      <div className="hidden rounded-xl border border-emerald-400/30 p-3 text-xs sm:block">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 shrink-0 text-emerald-400">
            <path d={shieldPath} />
          </Icon>
          Local · Private
        </p>
        <p className="mt-2 leading-relaxed">
          Safe for your projects and your company's: it is like using your AI in your own terminal.
        </p>
        <ul className="mt-2 space-y-1.5 text-white/80">
          {points.map((point) => (
            <li key={point} className="flex gap-2">
              <Icon className="mt-0.5 size-3.5 shrink-0 text-emerald-400">
                <path d={checkPath} />
              </Icon>
              {point}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-3 cursor-pointer font-semibold text-brand-soft underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-brand"
        >
          Why it is safe
        </button>
      </div>

      <Modal open={open} title="Safe to use on your code" wide onClose={() => setOpen(false)}>
        <p className="mt-3 leading-relaxed">
          Using VibeFlow is like using Claude Code or Codex yourself in a terminal. It only
          organizes the work: plans, tasks, runs and code review.
        </p>
        <ul className="mt-4 space-y-4">
          {reasons.map((reason) => (
            <li key={reason.title} className="flex gap-3">
              <Icon className="mt-1 size-4 shrink-0 text-emerald-400">
                <path d={checkPath} />
              </Icon>
              <div className="min-w-0">
                <h3 className="font-semibold">{reason.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/75">{reason.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
