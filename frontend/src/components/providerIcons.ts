// Icons that can be chosen for an AI provider. "generic" is for any other tool.
export const providerIcons = [
  { id: 'codex', label: 'Codex' },
  { id: 'claude', label: 'Claude' },
  { id: 'copilot', label: 'Copilot' },
  { id: 'openrouter', label: 'OpenRouter' },
  { id: 'generic', label: 'Other' },
] as const

export type ProviderIconId = (typeof providerIcons)[number]['id']

export const providerIconIds = providerIcons.map((icon) => icon.id) as [
  ProviderIconId,
  ...ProviderIconId[],
]
