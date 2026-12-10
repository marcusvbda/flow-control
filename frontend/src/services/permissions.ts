import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './backend'

const permissionsKey = ['system-permissions'] as const

export interface Permission {
  id: string
  name: string
  description: string
  // "pending": not asked yet.
  status: 'granted' | 'denied' | 'pending'
}

// What the system must allow before the app is used. Empty where nothing has to be allowed. It is
// read again when the window gets the focus, such as on the way back from the system settings.
export function usePermissions() {
  return useQuery({
    queryKey: permissionsKey,
    queryFn: () => api<Permission[]>('/api/system/permissions'),
  })
}

// Makes the system ask the user, or checks again what the user answered.
export function useRequestPermission() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      api<Permission[]>(`/api/system/permissions/${id}/request`, { method: 'POST' }),
    onSuccess: (permissions) => client.setQueryData(permissionsKey, permissions),
  })
}

export function useOpenPermissionSettings() {
  return useMutation({
    mutationFn: () =>
      api<{ opened: boolean }>('/api/system/permissions/open-settings', { method: 'POST' }),
  })
}
