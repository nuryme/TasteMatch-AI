import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'

export function usePublicSettings() {
  return useQuery({
    queryKey: ['settings', 'public'],
    queryFn: () => api.get('/settings/public').then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  })
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ['settings', 'admin'],
    queryFn: () => api.get('/settings').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => api.patch('/settings', payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  })
}

export function useClearAiCache() {
  return useMutation({
    mutationFn: () => api.delete('/ai/cache').then((r) => r.data),
  })
}
