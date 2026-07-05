// Minimal protected page proving the auth loop. Expanded in Build Order step 5+ (orders, loyalty).
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider.jsx'

export default function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen items-center">
      <div className="mx-auto w-full max-w-md px-6">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Your account</p>
        <h1 className="font-display text-4xl">{user.name || user.email}</h1>
        <dl className="mt-8 space-y-3 text-cream/80">
          <div className="flex justify-between border-b border-cream/10 pb-3">
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div className="flex justify-between border-b border-cream/10 pb-3">
            <dt>Role</dt>
            <dd className="capitalize">{user.role}</dd>
          </div>
          <div className="flex justify-between border-b border-cream/10 pb-3">
            <dt>Loyalty points</dt>
            <dd>{user.loyaltyPoints}</dd>
          </div>
          <div className="flex justify-between border-b border-cream/10 pb-3">
            <dt>Referral code</dt>
            <dd className="font-mono text-saffron">{user.referralCode}</dd>
          </div>
        </dl>
        <button
          onClick={async () => {
            await logout()
            navigate('/')
          }}
          className="mt-10 w-full rounded-full border border-cream/20 py-3 text-cream hover:border-saffron"
        >
          Sign out
        </button>
      </div>
    </main>
  )
}
