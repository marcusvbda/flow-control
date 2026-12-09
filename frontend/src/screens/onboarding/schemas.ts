import { z } from 'zod'
import { providerIconIds } from '../../components/providerIcons'

// Absolute path on macOS/Linux ("/..."), Windows ("C:\..." or "C:/...") or a network share ("\\...").
const absolutePath = /^(\/|[A-Za-z]:[\\/]|\\\\)/

export const workspaceSchema = z.object({
  workspaceDir: z
    .string()
    .trim()
    .min(1, 'Choose a folder for your workspace.')
    .regex(absolutePath, 'Enter the full path of the folder.'),
})

// What the user fills in to add a provider.
export const providerFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name for the provider.').max(40, 'Use a shorter name.'),
  alias: z
    .string()
    .trim()
    .min(1, 'Enter the terminal command.')
    .max(64, 'Use a shorter command.')
    .regex(/^[A-Za-z0-9][\w.-]*$/, 'Use only letters, numbers, "-", "_" or "." (no spaces).'),
  icon: z.enum(providerIconIds),
})

export const providerSchema = providerFormSchema.extend({ id: z.string() })
export type Provider = z.infer<typeof providerSchema>

// A command can identify only one provider.
export function isAliasTaken(providers: Provider[], alias: string, ignoreId?: string) {
  const wanted = alias.trim().toLowerCase()
  return providers.some(
    (provider) => provider.id !== ignoreId && provider.alias.toLowerCase() === wanted,
  )
}

export const providersSchema = z.object({
  providers: z
    .array(providerSchema)
    .min(1, 'Add at least one provider to continue.')
    .refine(
      (providers) => providers.every((p, i) => !isAliasTaken(providers.slice(0, i), p.alias)),
      'Each provider needs a different terminal command.',
    ),
})

// Everything that the wizard collects. Each step adds its own fields here.
export type WizardData = z.infer<typeof workspaceSchema> & z.infer<typeof providersSchema>

// Schema that must pass before the user can leave each step (by index). A step without a
// schema can always continue.
export const stepSchemas: Record<number, z.ZodType | undefined> = {
  1: workspaceSchema,
  2: providersSchema,
}
