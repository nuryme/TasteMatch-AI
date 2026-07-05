import { createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home.jsx'

// ponytail: routes added per build-order step, all lazy except Home
export const router = createBrowserRouter([{ path: '/', element: <Home /> }])
