import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'

export function useCreateOrder() {
  return useMutation({
    mutationFn: (payload) => api.post('/orders', payload).then((r) => r.data),
  })
}

export function useMyOrders() {
  return useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: () => api.get('/orders/mine').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useAdminOrders(status) {
  return useQuery({
    queryKey: ['orders', 'admin', status],
    queryFn: () => api.get('/orders', { params: status ? { status } : {} }).then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => api.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })
}
