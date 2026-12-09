import { useState } from 'react'
import { useParams } from 'react-router'
import { MotionList } from '../components/motion'
import NotFound from '../components/NotFound'
import PageShell from '../components/PageShell'
import ProjectActions from '../components/ProjectActions'
import Breadcrumb from '../components/Breadcrumb'
import Button from '../components/Button'
import Icon, { folderPath, plusPath } from '../components/Icon'
import IconTile from '../components/IconTile'
import ProjectInfo from '../components/ProjectInfo'
import SearchInput from '../components/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useBootstrap } from '../services/bootstrap'
import FlowCard from './project/FlowCard'
import { flowsByProject } from './project/mock'

export default function Project() {
  const { projectId } = useParams()
  const { data } = useBootstrap()
  const project = data?.projects?.find((item) => item.id === projectId)
  const [search, setSearch] = useState('')
  // A hook cannot come after the early return below, so it is here.
  const debouncedSearch = useDebouncedValue(search)

  if (!project) {
    return <NotFound message="Project not found" />
  }

  const query = debouncedSearch.trim().toLowerCase()
  const flows = (flowsByProject[project.id] ?? []).filter((flow) =>
    `${flow.code} ${flow.title}`.toLowerCase().includes(query),
  )

  return (
    <PageShell
      header={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/', icon: <path d={folderPath} /> },
              { label: project.name },
            ]}
          />
          <ProjectActions />
        </div>
      }
    >
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="flex items-start gap-5">
          <IconTile>
            <path d={folderPath} />
          </IconTile>
          <ProjectInfo
            project={project}
            workspaceDir={data?.workspaceDir ?? ''}
            heading="h1"
            titleClassName="text-3xl font-bold tracking-tight"
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search flows..."
          className="min-w-56 flex-1 sm:max-w-sm"
        />
        <Button className="ml-auto px-5">
          <Icon>
            <path d={plusPath} />
          </Icon>
          New Flow
        </Button>
      </div>

      {flows.length === 0 ? (
        <p className="py-10 text-center text-muted">No flows found.</p>
      ) : (
        <MotionList className="flex flex-col gap-4">
          {flows.map((flow) => (
            <FlowCard key={flow.id} projectId={project.id} flow={flow} />
          ))}
        </MotionList>
      )}
    </PageShell>
  )
}
