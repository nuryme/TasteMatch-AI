import { useQuery } from '@tanstack/react-query'
import { api } from './axios.js'

export function useAnalyticsSummary(range) {
  return useQuery({
    queryKey: ['analytics', 'summary', range],
    queryFn: () => api.get('/analytics/summary', { params: { range } }).then((r) => r.data),
    staleTime: 60 * 1000,
  })
}

export function useTopItems(range) {
  return useQuery({
    queryKey: ['analytics', 'top-items', range],
    queryFn: () => api.get('/analytics/top-items', { params: { range } }).then((r) => r.data),
    staleTime: 60 * 1000,
  })
}

export function usePeakHours(range) {
  return useQuery({
    queryKey: ['analytics', 'peak-hours', range],
    queryFn: () => api.get('/analytics/peak-hours', { params: { range } }).then((r) => r.data),
    staleTime: 60 * 1000,
  })
}
