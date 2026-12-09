import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './screens/Home'
import Flow from './screens/Flow'
import Project from './screens/Project'
import Providers from './screens/Providers'
import Settings from './screens/Settings'
import Onboarding from './screens/onboarding'
import { useBootstrap } from './services/bootstrap'
import Loading from './components/Loading'
import Toaster from './components/Toaster'

export default function App() {
  const { isPending, data } = useBootstrap()

  const showOnboarding = Boolean(!data?.workspaceDir)

  const phase = isPending ? 'loading' : showOnboarding ? 'onboarding' : 'app'

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {phase === 'loading' ? (
            <Loading className="h-dvh" />
          ) : phase === 'onboarding' ? (
            <Onboarding />
          ) : (
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="projects/:projectId" element={<Project />} />
                <Route path="projects/:projectId/flows/:flowId" element={<Flow />} />
                <Route path="providers" element={<Providers />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          )}
        </motion.div>
      </AnimatePresence>
      <Toaster />
    </MotionConfig>
  )
}
