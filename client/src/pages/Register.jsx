import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { createUserWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth'
import { toast } from 'sonner'
import { auth, googleProvider } from '../lib/firebase.js'

const inputCls =
  'w-full rounded-lg border border-cream/15 bg-ink-soft px-4 py-3 text-cream placeholder:text-cream/40 focus:border-saffron focus:outline-none'

export default function Register() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const refFromUrl = searchParams.get('ref') || ''

  useEffect(() => {
    if (refFromUrl) sessionStorage.setItem('referralCode', refFromUrl)
  }, [refFromUrl])

  async function run(fn) {
    setError('')
    setBusy(true)
    try {
      await fn()
      toast.success('Account created — welcome!')
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err.code === 'auth/email-already-in-use'
          ? 'That email is already registered.'
          : err.code === 'auth/weak-password'
            ? 'Password must be at least 6 characters.'
            : 'Sign-up failed. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(e) {
    e.preventDefault()
    const { name, email, password, referralCode } = Object.fromEntries(new FormData(e.currentTarget))
    // stored before signup so the /auth/jwt exchange in AuthProvider picks it up
    if (referralCode) sessionStorage.setItem('referralCode', referralCode.trim())
    run(async () => {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      if (name) await updateProfile(cred.user, { displayName: name })
    })
  }

  return (
    <main className="flex min-h-screen items-center">
      <div className="mx-auto w-full max-w-md px-6">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
        <h1 className="font-display text-4xl">Create your account</h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input className={inputCls} name="name" placeholder="Name" autoComplete="name" />
          <input className={inputCls} name="email" type="email" placeholder="Email" required autoComplete="email" />
          <input className={inputCls} name="password" type="password" placeholder="Password (6+ characters)" required autoComplete="new-password" />
          <input
            className={inputCls}
            name="referralCode"
            defaultValue={refFromUrl}
            placeholder="Referral code (optional)"
          />
          {error && <p className="text-sm text-saffron">{error}</p>}
          <button disabled={busy} className="w-full rounded-full bg-saffron py-3 font-semibold text-ink disabled:opacity-50">
            Create account
          </button>
        </form>
        <button
          onClick={() => run(() => signInWithPopup(auth, googleProvider))}
          disabled={busy}
          className="mt-4 w-full rounded-full border border-cream/20 py-3 text-cream disabled:opacity-50"
        >
          Continue with Google
        </button>
        <p className="mt-6 text-sm text-cream/60">
          Already have an account?{' '}
          <Link to="/login" className="text-saffron underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
