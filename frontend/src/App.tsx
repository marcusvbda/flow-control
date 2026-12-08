import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './screens/Home'
import Onboarding from './screens/Onboarding'
import { useBackendStore } from './stores/backend'
import { useQuery } from '@tanstack/react-query'
import { api } from './services/backend'
import Loading from './components/Loading'

interface IData {
  showOnboard?: Boolean
}

export default function App() {
  const { isPending, data } = useQuery({
    queryKey: ['hello'],
    queryFn: () => api<IData>('/api/settings/bootstrap'),
  })

  const showOnboarding = Boolean(data?.showOnboard)

  if (isPending) return <Loading />
  if (showOnboarding) return <Onboarding />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
      </Route>
    </Routes>
  )
}
