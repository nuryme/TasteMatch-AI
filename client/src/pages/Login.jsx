import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth'
import { toast } from 'sonner'
import { auth, googleProvider } from '../lib/firebase.js'

const inputCls =
  'w-full rounded-lg border border-cream/15 bg-ink-soft px-4 py-3 text-cream placeholder:text-cream/40 focus:border-saffron focus:outline-none'

export default function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  async function run(fn) {
    setError('')
    setBusy(true)
    try {
      await fn()
      toast.success('Welcome back!')
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.code === 'auth/invalid-credential' ? 'Wrong email or password.' : 'Sign-in failed. Try again.')
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(e) {
    e.preventDefault()
    const { email, password } = Object.fromEntries(new FormData(e.currentTarget))
    run(() => signInWithEmailAndPassword(auth, email, password))
  }

  return (
    <main className="flex min-h-screen items-center">
      <div className="mx-auto w-full max-w-md px-6">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
        <h1 className="font-display text-4xl">Welcome back</h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input className={inputCls} name="email" type="email" placeholder="Email" required autoComplete="email" />
          <input className={inputCls} name="password" type="password" placeholder="Password" required autoComplete="current-password" />
          {error && <p className="text-sm text-saffron">{error}</p>}
          <button disabled={busy} className="w-full rounded-full bg-saffron py-3 font-semibold text-ink disabled:opacity-50">
            Sign in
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
          New here?{' '}
          <Link to="/register" className="text-saffron underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  )
}
