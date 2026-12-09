// Example data for the onboarding screens: nothing is saved anywhere yet.
export const exampleWorkspace = '~/flowcontrol'

export const exampleProject = {
  name: 'FlowControl',
  description: 'Main project to build and evolve the application.',
}

export const exampleProviders: { name: string; alias: string; icon: 'claude' | 'codex' }[] = [
  { name: 'Claude', alias: 'claude', icon: 'claude' },
  { name: 'Claude Work', alias: 'claude-work', icon: 'claude' },
  { name: 'Claude Personal', alias: 'claude-personal', icon: 'claude' },
  { name: 'Codex', alias: 'codex', icon: 'codex' },
]
