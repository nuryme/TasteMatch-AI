import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home.jsx'
import { RequireAuth } from './components/guards.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))

const lazyEl = (el) => <Suspense fallback={null}>{el}</Suspense>

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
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
])
