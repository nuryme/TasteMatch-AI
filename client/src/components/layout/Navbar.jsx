import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'
import { useCart } from '../../context/CartProvider.jsx'
import logo from '../../assets/logo.png'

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
      to="/dashboard"
      className="inline-block rounded-full border border-cream/20 px-5 py-2 text-sm text-cream hover:border-saffron"
    >
      Dashboard
    </Link>
  ) : (
    <Link onClick={onNavigate} to="/login" className="inline-block rounded-full bg-saffron px-5 py-2 text-sm font-semibold text-ink">
      Login
    </Link>
  )
}

function CartButton() {
  const { count, toggle } = useCart()
  return (
    <button onClick={toggle} aria-label="Open cart" className="relative text-cream/80 hover:text-cream">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 3h2l.4 2M7 13h10l3-8H5.4M7 13L5.4 5M7 13l-1.5 6h11M9 21a1 1 0 100-2 1 1 0 000 2zM18 21a1 1 0 100-2 1 1 0 000 2z" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-saffron text-[10px] font-semibold text-ink">
          {count}
        </span>
      )}
    </button>
  )
}

export default function Navbar() {
  const { user, loading } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <Link to="/" onClick={() => setOpen(false)}>
          <img src={logo} alt="Saffron House" className="h-6 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <CartButton />
          <AuthAction user={user} loading={loading} />
        </div>

        <div className="flex items-center gap-5 md:hidden">
          <CartButton />
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex flex-col gap-1.5"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <span className="block h-0.5 w-6 bg-cream" />
            <span className="block h-0.5 w-6 bg-cream" />
            <span className="block h-0.5 w-6 bg-cream" />
          </button>
        </div>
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
