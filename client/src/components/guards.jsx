import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider.jsx'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return null
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

export function RequireAdmin({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export function RequireStaff({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!['staff', 'admin'].includes(user?.role)) return <Navigate to="/" replace />
  return children
}
