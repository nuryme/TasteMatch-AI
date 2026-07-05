import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'
import { RequireAuth, RequireAdmin } from './components/guards.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Events = lazy(() => import('./pages/Events.jsx'))
const Reserve = lazy(() => import('./pages/Reserve.jsx'))
const Menu = lazy(() => import('./pages/Menu.jsx'))
const MenuItemDetail = lazy(() => import('./pages/MenuItemDetail.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Assistant = lazy(() => import('./features/ai-assistant/Assistant.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'))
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
      {
        path: '/account',
        element: lazyEl(
          <RequireAuth>
            <Account />
          </RequireAuth>,
        ),
      },
      {
        path: '/checkout',
        element: lazyEl(
          <RequireAuth>
            <Checkout />
          </RequireAuth>,
        ),
      },
    ],
  },
  {
    path: '/admin',
    element: lazyEl(
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>,
    ),
    children: [
      { index: true, element: lazyEl(<AdminDashboard />) },
      { path: 'orders', element: lazyEl(<AdminOrders />) },
      { path: 'reservations', element: lazyEl(<AdminReservations />) },
      { path: 'reviews', element: lazyEl(<AdminReviews />) },
      { path: 'coupons', element: lazyEl(<AdminCoupons />) },
      { path: 'menu', element: lazyEl(<AdminMenu />) },
      { path: 'ai', element: lazyEl(<AdminAi />) },
    ],
  },
])
