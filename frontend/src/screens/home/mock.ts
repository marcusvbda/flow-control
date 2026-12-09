// Mock data, until the backend has projects and providers to show.
export interface ProjectData {
  id: string
  name: string
  path: string
  description: string
}

export const projects: ProjectData[] = [
  {
    id: 'flowcontrol',
    name: 'FlowControl',
    path: '~/Dev/flowcontrol',
    description: 'Core application, flows and automation tools.',
  },
  {
    id: 'talent-labs',
    name: 'Talent Labs',
    path: '~/Dev/talent-labs',
    description: 'AI-powered job search and CV optimization.',
  },
  {
    id: 'ecommerce-agents',
    name: 'E-commerce Agents',
    path: '~/Dev/ecommerce-agents',
    description: 'AI agents for e-commerce automation.',
  },
]
