import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'
import { useAuth } from '../context/AuthProvider.jsx'

export function useCreateOrder() {
  return useMutation({
    mutationFn: (payload) => api.post('/orders', payload).then((r) => r.data),
  })
}

export function useMyOrders() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: () => api.get('/orders/mine').then((r) => r.data),
    staleTime: 30 * 1000,
    enabled: Boolean(user),
  })
}

export function useAdminOrders(status) {
  return useQuery({
    queryKey: ['orders', 'admin', status],
    queryFn: () => api.get('/orders', { params: status ? { status } : {} }).then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.post(`/orders/${id}/cancel`).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => api.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })
}
