// Mock data, until the backend has the flows of each project.
export interface FlowData {
  id: string
  code: string
  title: string
  description: string
  waves: number
  tasks: number
  progress: number
  updated: string
}

export const flowsByProject: Record<string, FlowData[]> = {
  flowcontrol: [
    {
      id: 'fc-001',
      code: 'FC-001',
      title: 'Core Application',
      description: 'Build and evolve the FlowControl desktop application.',
      waves: 5,
      tasks: 35,
      progress: 43,
      updated: '2h ago',
    },
    {
      id: 'fc-002',
      code: 'FC-002',
      title: 'Providers Integration',
      description: 'Set up and improve AI providers (Claude, Codex, etc).',
      waves: 2,
      tasks: 6,
      progress: 40,
      updated: '1d ago',
    },
    {
      id: 'fc-003',
      code: 'FC-003',
      title: 'Documentation',
      description: 'Create and maintain project documentation.',
      waves: 2,
      tasks: 4,
      progress: 100,
      updated: '3d ago',
    },
  ],
  'talent-labs': [
    {
      id: 'tl-001',
      code: 'TL-001',
      title: 'Job Search',
      description: 'Find and rank job openings that match the profile.',
      waves: 3,
      tasks: 9,
      progress: 55,
      updated: '5h ago',
    },
    {
      id: 'tl-002',
      code: 'TL-002',
      title: 'CV Optimization',
      description: 'Adapt the CV to each job description.',
      waves: 2,
      tasks: 5,
      progress: 20,
      updated: '2d ago',
    },
  ],
  'ecommerce-agents': [
    {
      id: 'ea-001',
      code: 'EA-001',
      title: 'Catalog Agent',
      description: 'Keep product listings clean and up to date.',
      waves: 4,
      tasks: 16,
      progress: 80,
      updated: '1h ago',
    },
  ],
}
