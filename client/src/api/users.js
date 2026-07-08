import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'
import { useAuth } from '../context/AuthProvider.jsx'

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/auth/users').then((r) => r.data),
    staleTime: 60 * 1000,
  })
}

export function useSetUserRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role }) => api.patch(`/auth/users/${id}/role`, { role }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

/** PATCH /auth/me (allergies, favorites, name) — keeps the auth context in sync. */
export function useUpdateMe() {
  const { setUser } = useAuth()
  return useMutation({
    mutationFn: (payload) => api.patch('/auth/me', payload).then((r) => r.data),
    onSuccess: (data) => setUser((prev) => ({ ...prev, ...data })),
  })
}
