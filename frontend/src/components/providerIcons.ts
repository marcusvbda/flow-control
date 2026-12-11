// The tools that the app knows how to run. Each provider is one of them, with a command of its own.
export const providerIcons = [
  { id: 'claude', label: 'Claude' },
  { id: 'codex', label: 'Codex' },
] as const

export type ProviderIconId = (typeof providerIcons)[number]['id']

export const providerIconIds = providerIcons.map((icon) => icon.id) as [
  ProviderIconId,
  ...ProviderIconId[],
]
