import { useState } from 'react'
import Icon, { checkPath } from './Icon'
import Modal from './Modal'

const shieldPath = 'M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6Zm-3 9 2 2 4-4'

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

// Why it is safe to use the app on private code: one quiet line at the bottom of the sidebar, and
// the whole answer a click away. It was a large card; read once, it then took the space of the
// providers' status, which is read all day.
export default function PrivacyNotice() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        title="Local and private: why it is safe on your code"
        onClick={() => setOpen(true)}
        className="flex h-8 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg text-xs text-muted transition-colors hover:bg-white/4 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand sm:justify-start sm:px-2.5"
      >
        <Icon className="size-4 shrink-0 text-emerald-400">
          <path d={shieldPath} />
        </Icon>
        <span className="sr-only sm:not-sr-only">Local and private</span>
      </button>

      <Modal
        open={open}
        title="Safe to use on your code"
        wide
        closeOnEscape
        onClose={() => setOpen(false)}
      >
        <p className="leading-relaxed text-ink-2">
          Using VibeFlow is like using Claude Code or Codex yourself in a terminal. It only
          organizes the work: plans, tasks, runs and code review.
        </p>
        <ul className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {reasons.map((reason) => (
            <li key={reason.title} className="flex gap-3">
              <Icon className="mt-0.5 size-4 shrink-0 text-emerald-400">
                <path d={checkPath} />
              </Icon>
              <div className="min-w-0">
                <h3 className="font-medium text-ink">{reason.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-2">{reason.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}
