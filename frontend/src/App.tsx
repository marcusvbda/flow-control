import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './screens/Home'
import Onboarding from './screens/onboarding'
import { useQuery } from '@tanstack/react-query'
import { api } from './services/backend'
import Loading from './components/Loading'

interface IData {
  workspaceDir?: String
}

export default function App() {
  const { isPending, data } = useQuery({
    queryKey: ['settings-bootstrap'],
    queryFn: () => api<IData>('/api/settings/bootstrap'),
  })

  const showOnboarding = Boolean(!data?.workspaceDir)

  console.log(data)

  if (isPending) return <Loading className="py-20" />
  if (showOnboarding) return <Onboarding />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
      </Route>
    </Routes>
  )
}
