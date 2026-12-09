import { useState } from 'react'
import Button from '../components/Button'
import Icon, { folderPath, plusPath } from '../components/Icon'
import { MotionList } from '../components/motion'
import PageShell from '../components/PageShell'
import PageHeader from '../components/PageHeader'
import ProvidersBar from '../components/ProvidersBar'
import SearchInput from '../components/SearchInput'
import { useBootstrap } from '../services/bootstrap'
import { providers } from './providers/mock'
import { projects } from './home/mock'
import ProjectCard from './home/ProjectCard'

export default function Home() {
  const { data } = useBootstrap()
  const [search, setSearch] = useState('')

  const visible = projects.filter((project) =>
    project.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <PageShell
      header={
        <PageHeader
          icon={<path d={folderPath} />}
          title="Projects"
          subtitle="Manage your projects, flows and execution."
        >
          <ProvidersBar providers={providers} />
        </PageHeader>
      }
    >
      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search projects..."
          className="min-w-56 flex-1 sm:max-w-sm"
        />
        <Button className="ml-auto px-5">
          <Icon>
            <path d={plusPath} />
          </Icon>
          New Project
        </Button>
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-muted">No projects found.</p>
      ) : (
        <MotionList className="flex flex-col gap-4">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              workspaceDir={data?.workspaceDir ?? ''}
            />
          ))}
        </MotionList>
      )}
    </PageShell>
  )
}
