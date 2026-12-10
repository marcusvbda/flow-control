import { useToastStore } from '../stores/toast'
import { api } from './backend'

// What the buttons of the app call. The text of each prompt is not here: the backend builds it
// from the files of the project, and its template is backend/prompts/<action>.md.

async function copyToClipboard(text: string, title: string): Promise<boolean> {
  const showToast = useToastStore.getState().show
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // The clipboard can be blocked by the system.
    showToast(
      { tone: 'error', title: 'Could not copy', description: 'The clipboard is blocked.' },
      3000,
    )
    return false
  }
  showToast({ title, description: `${text.length.toLocaleString()} characters` }, 2500)
  return true
}

export const actions = {
  // For now it only copies the prompt. Later it will run it in the terminal.
  async plan(projectId: string, flowId: string): Promise<string | null> {
    let prompt: string
    try {
      const response = await api<{ prompt: string }>(
        `/api/projects/${encodeURIComponent(projectId)}/flows/${encodeURIComponent(flowId)}/plan-prompt`,
      )
      prompt = response.prompt
    } catch (error) {
      useToastStore.getState().show({
        tone: 'error',
        title: 'Could not build the prompt',
        description: error instanceof Error ? error.message : undefined,
      })
      return null
    }
    await copyToClipboard(prompt, 'Plan prompt copied to clipboard')
    return prompt
  },
}
