import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'
import { RequireAuth, RequireAdmin, RequireStaff } from './components/guards.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Events = lazy(() => import('./pages/Events.jsx'))
const Reserve = lazy(() => import('./pages/Reserve.jsx'))
const Menu = lazy(() => import('./pages/Menu.jsx'))
const MenuItemDetail = lazy(() => import('./pages/MenuItemDetail.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Assistant = lazy(() => import('./features/ai-assistant/Assistant.jsx'))

const DashboardLayout = lazy(() => import('./pages/dashboard/DashboardLayout.jsx'))
const DashboardIndex = lazy(() => import('./pages/dashboard/DashboardIndex.jsx'))
const MyOrders = lazy(() => import('./pages/dashboard/MyOrders.jsx'))
const MyReservations = lazy(() => import('./pages/dashboard/MyReservations.jsx'))
const LoyaltyPage = lazy(() => import('./pages/dashboard/LoyaltyPage.jsx'))
const Favorites = lazy(() => import('./pages/dashboard/Favorites.jsx'))
const Preferences = lazy(() => import('./pages/dashboard/Preferences.jsx'))
const ManageUsers = lazy(() => import('./pages/dashboard/ManageUsers.jsx'))

const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'))
const AdminReservations = lazy(() => import('./pages/admin/AdminReservations.jsx'))
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews.jsx'))
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons.jsx'))
const AdminMenu = lazy(() => import('./pages/admin/AdminMenu.jsx'))
const AdminAi = lazy(() => import('./pages/admin/AdminAi.jsx'))

const lazyEl = (el) => <Suspense fallback={null}>{el}</Suspense>

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: lazyEl(<About />) },
      { path: '/menu', element: lazyEl(<Menu />) },
      { path: '/menu/:slug', element: lazyEl(<MenuItemDetail />) },
      { path: '/events', element: lazyEl(<Events />) },
      { path: '/reserve', element: lazyEl(<Reserve />) },
      { path: '/assistant', element: lazyEl(<Assistant />) },
      { path: '/login', element: lazyEl(<Login />) },
      { path: '/register', element: lazyEl(<Register />) },
      { path: '/checkout', element: lazyEl(<Checkout />) },
      { path: '/account', element: <Navigate to="/dashboard" replace /> },
      { path: '/admin/*', element: <Navigate to="/dashboard" replace /> },
      {
        path: '/dashboard',
        element: lazyEl(
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>,
        ),
        children: [
          { index: true, element: lazyEl(<DashboardIndex />) },
          // customer
          { path: 'orders', element: lazyEl(<MyOrders />) },
          { path: 'reservations', element: lazyEl(<MyReservations />) },
          { path: 'loyalty', element: lazyEl(<LoyaltyPage />) },
          { path: 'favorites', element: lazyEl(<Favorites />) },
          { path: 'preferences', element: lazyEl(<Preferences />) },
          // staff (+ owner)
          { path: 'orders-board', element: lazyEl(<RequireStaff><AdminOrders /></RequireStaff>) },
          { path: 'reservations-board', element: lazyEl(<RequireStaff><AdminReservations /></RequireStaff>) },
          // owner only
          { path: 'menu', element: lazyEl(<RequireAdmin><AdminMenu /></RequireAdmin>) },
          { path: 'reviews', element: lazyEl(<RequireAdmin><AdminReviews /></RequireAdmin>) },
          { path: 'coupons', element: lazyEl(<RequireAdmin><AdminCoupons /></RequireAdmin>) },
          { path: 'ai', element: lazyEl(<RequireAdmin><AdminAi /></RequireAdmin>) },
          { path: 'users', element: lazyEl(<RequireAdmin><ManageUsers /></RequireAdmin>) },
        ],
      },
    ],
  },
])
