import type { ReactNode } from 'react'
import Pill, { type PillTone } from '../components/Pill'
import Button from '../components/Button'
import Icon, {
  arrowRightPath,
  checkCirclePath,
  circleShapes,
  folderPath,
  warningShapes,
} from '../components/Icon'
import {
  useOpenPermissionSettings,
  useRequestPermission,
  type Permission,
} from '../services/permissions'

const statuses: Record<Permission['status'], { label: string; tone: PillTone; icon: ReactNode }> = {
  granted: { label: 'Allowed', tone: 'done', icon: <path d={checkCirclePath} /> },
  denied: { label: 'Not allowed', tone: 'danger', icon: warningShapes },
  pending: { label: 'Not asked yet', tone: 'neutral', icon: circleShapes },
}

// Shown before everything else while the system has not allowed what the app needs. It can only be
// left when all of it is allowed.
export default function Permissions({
  permissions,
  onContinue,
}: {
  permissions: Permission[]
  onContinue: () => void
}) {
  const request = useRequestPermission()
  const openSettings = useOpenPermissionSettings()
  const allowed = permissions.every((permission) => permission.status === 'granted')
  const refused = permissions.some((permission) => permission.status === 'denied')
  const error = request.error ?? openSettings.error

  return (
    <main className="flex h-dvh animate-rise flex-col text-ink">
      <div className="scroll-minimal min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 sm:px-8">
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center gap-8 py-8 short:gap-3 short:py-3">
          <header className="flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-2xl bg-brand/15 text-brand short:hidden">
              <Icon className="size-10">
                <path d={folderPath} />
              </Icon>
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl short:mt-0 short:text-2xl!">
              Allow access to your folders
            </h1>
            <p className="mt-2 text-base text-balance text-muted sm:text-lg short:text-sm!">
              macOS only lets VibeFlow and the AI tools that it runs work in these folders after you
              allow it.
            </p>
          </header>

          <ul className="flex flex-col gap-3 short:gap-2">
            {permissions.map((permission) => {
              const status = statuses[permission.status]
              const asking = request.isPending && request.variables === permission.id
              return (
                <li
                  key={permission.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-line bg-surface p-4 short:py-2.5"
                >
                  <div className="min-w-0 flex-1 basis-40">
                    <h2 className="font-semibold">{permission.name}</h2>
                    <p className="text-sm text-muted">{permission.description}</p>
                  </div>
                  <Pill role="status" tone={status.tone} icon={status.icon}>
                    {status.label}
                  </Pill>
                  {permission.status !== 'granted' && (
                    <Button
                      variant="secondary"
                      onClick={() => request.mutate(permission.id)}
                      disabled={request.isPending}
                      aria-label={`${permission.status === 'denied' ? 'Check' : 'Allow'} ${permission.name}`}
                      size="sm"
                    >
                      {asking
                        ? 'Waiting...'
                        : permission.status === 'denied'
                          ? 'Check again'
                          : 'Allow'}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>

          {refused && (
            <div className="flex flex-col items-center gap-3 text-center short:gap-2">
              <p className="text-sm text-muted">
                macOS does not ask twice. Turn the folder on in System Settings, under Privacy &
                Security, Files and Folders. If it still shows as not allowed, quit the app and open
                it again.
              </p>
              <Button variant="secondary" onClick={() => openSettings.mutate()} size="sm">
                Open System Settings
              </Button>
            </div>
          )}

          {error && (
            <p role="alert" className="text-center text-sm text-red-400">
              {error.message}
            </p>
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-line px-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-3 py-6 short:py-3">
          <p className="text-sm text-muted">
            {allowed ? 'Everything is allowed.' : 'Allow every folder to continue.'}
          </p>
          <Button onClick={onContinue} disabled={!allowed} className="ml-auto">
            Continue
            <Icon>
              <path d={arrowRightPath} />
            </Icon>
          </Button>
        </div>
      </footer>
    </main>
  )
}
