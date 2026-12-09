import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './screens/Home'
import Onboarding from './screens/onboarding'
import { useQuery } from '@tanstack/react-query'
import { api } from './services/backend'
import { bootstrapKey } from './services/bootstrap'
import Loading from './components/Loading'

interface IData {
  workspaceDir?: String
}

export default function App() {
  const { isPending, data } = useQuery({
    queryKey: bootstrapKey,
    queryFn: () => api<IData>('/api/system/bootstrap'),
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
