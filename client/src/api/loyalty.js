import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './axios.js'

export function useLoyalty() {
  return useQuery({
    queryKey: ['loyalty', 'mine'],
    queryFn: () => api.get('/loyalty/mine').then((r) => r.data),
    staleTime: 30 * 1000,
  })
}

export function useRedeemLoyalty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post('/loyalty/redeem').then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loyalty'] }),
  })
}
