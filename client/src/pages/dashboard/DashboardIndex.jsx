import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'

const AdminDashboard = lazy(() => import('../admin/AdminDashboard.jsx'))
const Overview = lazy(() => import('./Overview.jsx'))

// role-specific landing page for /dashboard
export default function DashboardIndex() {
  const { user } = useAuth()
  if (user?.role === 'staff') return <Navigate to="/dashboard/orders-board" replace />
  return <Suspense fallback={null}>{user?.role === 'admin' ? <AdminDashboard /> : <Overview />}</Suspense>
}
