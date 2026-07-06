import axios from 'axios'
import { toast } from 'sonner'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err.response?.status
    const url = err.config?.url || ''
    // auth endpoints handle their own failures; everything else = stale session
    if ((status === 401 || status === 403) && !url.includes('/auth/')) {
      const [{ auth }, { signOut }] = await Promise.all([
        import('../lib/firebase.js'),
        import('firebase/auth'),
      ])
      await signOut(auth).catch(() => {})
      if (window.location.pathname !== '/login') {
        toast.error('Your session expired — please log in again.')
        window.location.assign('/login')
      }
    }
    return Promise.reject(err)
  },
)
