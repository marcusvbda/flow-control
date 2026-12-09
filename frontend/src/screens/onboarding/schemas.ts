import { z } from 'zod'

// Absolute path on macOS/Linux ("/..."), Windows ("C:\..." or "C:/...") or a network share ("\\...").
const absolutePath = /^(\/|[A-Za-z]:[\\/]|\\\\)/

export const workspaceSchema = z.object({
  workspaceDir: z
    .string()
    .trim()
    .min(1, 'Choose a folder for your workspace.')
    .regex(absolutePath, 'Enter the full path of the folder.'),
})

// Everything that the wizard collects. Each step adds its own fields here.
export type WizardData = z.infer<typeof workspaceSchema>

// Schema that must pass before the user can leave each step (by index). A step without a
// schema can always continue.
export const stepSchemas: Record<number, z.ZodType | undefined> = {
  1: workspaceSchema,
}
