import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './screens/Home'
import Settings from './screens/Settings'

// One <Route> per screen.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
