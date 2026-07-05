import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'

export function useValidateCoupon() {
  return useMutation({
    mutationFn: ({ code, subtotal }) => api.post('/coupons/validate', { code, subtotal }).then((r) => r.data),
  })
}

export function useAdminCoupons() {
  return useQuery({
    queryKey: ['coupons', 'admin'],
    queryFn: () => api.get('/coupons').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useCreateCoupon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => api.post('/coupons', payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] }),
  })
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.patch(`/coupons/${id}`, payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] }),
  })
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/coupons/${id}`).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] }),
  })
}
