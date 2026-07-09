import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthProvider.jsx'

const LINKS = {
  customer: [
    { to: '/dashboard', label: 'Overview', end: true },
    { to: '/dashboard/orders', label: 'My Orders' },
    { to: '/dashboard/reservations', label: 'Reservations' },
    { to: '/dashboard/loyalty', label: 'Loyalty & Rewards' },
    { to: '/dashboard/favorites', label: 'Favorites' },
    { to: '/dashboard/preferences', label: 'Preferences' },
  ],
  staff: [
    { to: '/dashboard/orders-board', label: "Today's Orders" },
    { to: '/dashboard/reservations-board', label: 'Reservations' },
  ],
  admin: [
    { to: '/dashboard', label: 'Overview', end: true },
    { to: '/dashboard/orders-board', label: 'Orders' },
    { to: '/dashboard/menu', label: 'Menu' },
    { to: '/dashboard/reservations-board', label: 'Reservations' },
    { to: '/dashboard/reviews', label: 'Reviews' },
    { to: '/dashboard/coupons', label: 'Coupons' },
    { to: '/dashboard/ai', label: 'AI' },
    { to: '/dashboard/users', label: 'Manage Users' },
  ],
}

const ROLE_LABEL = { customer: 'Your account', staff: 'Staff', admin: 'Owner' }

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = LINKS[user.role] || LINKS.customer

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/')
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:gap-10">
      <aside className="shrink-0 md:w-52">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-saffron">{ROLE_LABEL[user.role]}</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible" aria-label="Dashboard">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-ink-soft text-saffron' : 'text-cream/70 hover:text-cream'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm text-cream/70 hover:text-saffron md:mt-4 md:border-t md:border-cream/10 md:pt-4"
          >
            Log out
          </button>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}
