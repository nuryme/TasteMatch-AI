import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from './axios.js'
import { useAuth } from '../context/AuthProvider.jsx'

export function useRecommend() {
  return useMutation({
    mutationFn: (input) => api.post('/ai/recommend', input).then((r) => r.data),
  })
}

export function useAiSearch() {
  return useMutation({
    mutationFn: (query) => api.post('/ai/search', { query }).then((r) => r.data),
  })
}

export function useUpsell(menuItemId) {
  return useQuery({
    queryKey: ['ai', 'upsell', menuItemId],
    queryFn: () => api.get(`/ai/upsell/${menuItemId}`).then((r) => r.data),
    enabled: Boolean(menuItemId),
    staleTime: 60 * 60 * 1000,
  })
}

export function useReviewSummary(itemId) {
  return useQuery({
    queryKey: ['ai', 'review-summary', itemId],
    queryFn: () => api.get('/ai/review-summary', { params: { itemId } }).then((r) => r.data),
    enabled: Boolean(itemId),
    staleTime: 60 * 60 * 1000,
  })
}

export function useHomeRecommendation() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['ai', 'home-recommendation'],
    queryFn: () => api.get('/ai/home-recommendation').then((r) => r.data),
    enabled: Boolean(user),
    staleTime: 60 * 60 * 1000,
  })
}
