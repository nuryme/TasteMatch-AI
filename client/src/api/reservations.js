import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'
import { useAuth } from '../context/AuthProvider.jsx'

export function useSlots(date) {
  return useQuery({
    queryKey: ['reservations', 'slots', date],
    queryFn: () => api.get('/reservations/slots', { params: { date } }).then((r) => r.data),
    enabled: Boolean(date),
    staleTime: 60 * 1000,
  })
}

export function useCreateReservation() {
  return useMutation({
    mutationFn: (payload) => api.post('/reservations', payload).then((r) => r.data),
  })
}

export function useMyReservations() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['reservations', 'mine'],
    queryFn: () => api.get('/reservations/mine').then((r) => r.data),
    staleTime: 60 * 1000,
    enabled: Boolean(user),
  })
}

export function useAdminReservations(status) {
  return useQuery({
    queryKey: ['reservations', 'admin', status],
    queryFn: () => api.get('/reservations', { params: status ? { status } : {} }).then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useUpdateReservationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => api.patch(`/reservations/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reservations'] }),
  })
}
