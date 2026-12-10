import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useState } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Actions from './screens/Actions'
import Home from './screens/Home'
import Flow from './screens/Flow'
import Project from './screens/Project'
import Review from './screens/Review'
import Providers from './screens/Providers'
import Settings from './screens/Settings'
import Onboarding from './screens/onboarding'
import Permissions from './screens/Permissions'
import { useBootstrap } from './services/bootstrap'
import { usePermissions } from './services/permissions'
import Loading from './components/Loading'
import BackendError from './components/BackendError'
import Toaster from './components/Toaster'

export default function App() {
  const { isPending, isFetching, error, data, refetch } = useBootstrap()
  const permissions = usePermissions()

  // The permissions screen opens while something is not allowed, and stays until the user leaves
  // it with "Continue".
  const [asking, setAsking] = useState(false)
  if (!asking && permissions.data?.some((permission) => permission.status !== 'granted')) {
    setAsking(true)
  }

  const showOnboarding = Boolean(!data?.workspaceDir)

  // Not being able to read the settings is not the same as not having them.
  const readError =
    data === undefined && error ? error : permissions.data === undefined ? permissions.error : null

  const phase =
    isPending || permissions.isPending
      ? 'loading'
      : readError
        ? 'error'
        : asking
          ? 'permissions'
          : showOnboarding
            ? 'onboarding'
            : 'app'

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
          ) : phase === 'error' ? (
            <BackendError
              message={readError?.message ?? ''}
              retrying={isFetching || permissions.isFetching}
              onRetry={() => {
                void refetch()
                void permissions.refetch()
              }}
            />
          ) : phase === 'permissions' ? (
            <Permissions permissions={permissions.data ?? []} onContinue={() => setAsking(false)} />
          ) : phase === 'onboarding' ? (
            <Onboarding />
          ) : (
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="projects/:projectId" element={<Project />} />
                <Route path="projects/:projectId/flows/:flowId" element={<Flow />} />
                <Route path="projects/:projectId/flows/:flowId/review" element={<Review />} />
                <Route path="actions" element={<Actions />} />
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
