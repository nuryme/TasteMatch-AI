import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/menu', label: 'Menu' },
  { to: '/events', label: 'Events' },
  { to: '/reserve', label: 'Reservations' },
]

function linkClass({ isActive }) {
  return `text-sm uppercase tracking-wide transition-colors ${isActive ? 'text-saffron' : 'text-cream/70 hover:text-cream'}`
}

function AuthAction({ user, loading, onNavigate }) {
  if (loading) return null
  return user ? (
    <Link
      onClick={onNavigate}
      to="/account"
      className="inline-block rounded-full border border-cream/20 px-5 py-2 text-sm text-cream hover:border-saffron"
    >
      Account
    </Link>
  ) : (
    <Link onClick={onNavigate} to="/login" className="inline-block rounded-full bg-saffron px-5 py-2 text-sm font-semibold text-ink">
      Login
    </Link>
  )
}

export default function Navbar() {
  const { user, loading } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <Link to="/" onClick={() => setOpen(false)} className="font-display text-xl tracking-wide text-cream">
          Saffron House
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <AuthAction user={user} loading={loading} />
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="flex flex-col gap-1.5 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <span className="block h-0.5 w-6 bg-cream" />
          <span className="block h-0.5 w-6 bg-cream" />
          <span className="block h-0.5 w-6 bg-cream" />
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-cream/10 px-6 py-4 md:hidden">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `py-3 text-sm uppercase tracking-wide ${isActive ? 'text-saffron' : 'text-cream/70'}`}
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <AuthAction user={user} loading={loading} onNavigate={() => setOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  )
}
