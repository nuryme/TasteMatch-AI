import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

export function useAdminMenuItems() {
  return useQuery({
    queryKey: ['menu', 'admin', 'all'],
    queryFn: () => api.get('/menu/admin/all').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => api.post('/menu', payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['menu'] }),
  })
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.patch(`/menu/${id}`, payload).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['menu'] }),
  })
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/menu/${id}`).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['menu'] }),
  })
}

export async function uploadMenuImage(file) {
  const { data: sig } = await api.post('/menu/upload-signature')
  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', sig.timestamp)
  form.append('signature', sig.signature)
  form.append('folder', sig.folder)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: 'POST', body: form })
  if (!res.ok) throw new Error('Image upload failed')
  const uploaded = await res.json()
  return uploaded.secure_url
}
