import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthProvider.jsx'

export default function Overview() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const referralLink = `${window.location.origin}/register?ref=${user.referralCode}`

  const sendPasswordReset = async () => {
    try {
      const [{ auth }, { sendPasswordResetEmail }] = await Promise.all([
        import('../../lib/firebase.js'),
        import('firebase/auth'),
      ])
      await sendPasswordResetEmail(auth, user.email)
      setResetSent(true)
    } catch {
      toast.error('Could not send the reset email — try again later.')
    }
  }

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Overview</p>
      <h1 className="font-display text-4xl">{user.name || user.email}</h1>

      {user.birthdayCoupon && (
        <div className="mt-6 rounded-xl border border-saffron/30 bg-ink-soft p-5">
          <p className="text-cream/80">
            🎂 Happy birthday! Here&apos;s <span className="font-mono text-saffron">{user.birthdayCoupon}</span> for $5
            off your next order.
          </p>
        </div>
      )}

      <dl className="mt-8 space-y-3 text-cream/80">
        <div className="flex justify-between border-b border-cream/10 pb-3">
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="flex justify-between border-b border-cream/10 pb-3">
          <dt>Role</dt>
          <dd className="capitalize">{user.role === 'admin' ? 'Owner' : user.role}</dd>
        </div>
        <div className="flex items-center justify-between border-b border-cream/10 pb-3">
          <dt>Password</dt>
          <dd>
            <button onClick={sendPasswordReset} disabled={resetSent} className="text-sm text-saffron underline-offset-4 hover:underline disabled:opacity-50">
              {resetSent ? 'Reset email sent ✓' : 'Send password reset email'}
            </button>
          </dd>
        </div>
      </dl>

      <h2 className="mt-12 font-display text-2xl">Refer a friend</h2>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <p className="flex-1 truncate font-mono text-sm text-saffron">{referralLink}</p>
        <button
          onClick={() => {
            navigator.clipboard.writeText(referralLink)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          }}
          className="shrink-0 rounded-full border border-cream/20 px-4 py-2 text-sm text-cream/80"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <button
        onClick={async () => {
          await logout()
          toast.success('Logged out')
          navigate('/')
        }}
        className="mt-12 w-full rounded-full border border-cream/20 py-3 text-cream hover:border-saffron"
      >
        Sign out
      </button>
    </main>
  )
}
