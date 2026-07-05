import { useQuery } from '@tanstack/react-query'
import { api } from './axios.js'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  })
}

export function useMenuItems(filters = {}) {
  return useQuery({
    queryKey: ['menu', filters],
    queryFn: () => api.get('/menu', { params: filters }).then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  })
}

export function useMenuItem(slug) {
  return useQuery({
    queryKey: ['menu', 'item', slug],
    queryFn: () => api.get(`/menu/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
  })
}
