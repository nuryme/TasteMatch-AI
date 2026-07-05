import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'

export function useReviews(itemId) {
  return useQuery({
    queryKey: ['reviews', itemId || 'restaurant'],
    queryFn: () => api.get('/reviews', { params: itemId ? { itemId } : {} }).then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => api.post('/reviews', payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  })
}

export function useAdminReviews() {
  return useQuery({
    queryKey: ['reviews', 'admin'],
    queryFn: () => api.get('/reviews/admin').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useToggleReviewApproval() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isApproved }) => api.patch(`/reviews/${id}/approve`, { isApproved }).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  })
}
