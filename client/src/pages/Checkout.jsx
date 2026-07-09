import { useState } from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useCart } from '../context/CartProvider.jsx'
import { useAuth } from '../context/AuthProvider.jsx'
import { useCreateOrder } from '../api/orders.js'
import { useMyReservations } from '../api/reservations.js'
import { useValidateCoupon } from '../api/coupons.js'
import { stripePromise } from '../lib/stripe.js'
import PaymentForm from '../features/checkout/PaymentForm.jsx'

const appearance = {
  theme: 'night',
  variables: { colorPrimary: '#D4A24E', colorBackground: '#151517', colorText: '#F4EFE6' },
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const createOrder = useCreateOrder()

  const [fulfillment, setFulfillment] = useState('pickup')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [address, setAddress] = useState('')
  const [reservationId, setReservationId] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false)
  const [checkoutData, setCheckoutData] = useState(null)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [formError, setFormError] = useState('')
  const [couponResult, setCouponResult] = useState(null)
  const validateCoupon = useValidateCoupon()

  const { data: reservations = [] } = useMyReservations()
  const today = new Date().toISOString().slice(0, 10)
  const upcomingReservations = reservations.filter(
    (r) => ['pending', 'confirmed'].includes(r.status) && r.date >= today,
  )

  if (items.length === 0 && !confirmedOrder) {
    return <Navigate to="/menu" replace />
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    setFormError('')
    if (fulfillment === 'delivery' && !address.trim()) {
      setFormError('Enter a delivery address.')
      return
    }
    if (!user && (!guestName.trim() || !guestEmail.trim())) {
      setFormError('Enter your name and email so we can reach you about the order.')
      return
    }
    try {
      const payload = {
        ...(!user && { guestInfo: { name: guestName.trim(), email: guestEmail.trim() } }),
        items: items.map((i) => ({ menuItemId: i.menuItemId, qty: i.qty, customizations: i.customizations })),
        fulfillment,
        ...(fulfillment === 'delivery' && { address: { line1: address } }),
        ...(fulfillment === 'dine-in' && reservationId && { reservationId }),
        ...(couponCode && { couponCode }),
        ...(useLoyaltyPoints && { useLoyaltyPoints: true }),
      }
      const data = await createOrder.mutateAsync(payload)
      setCheckoutData(data)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not start checkout')
    }
  }

  if (confirmedOrder) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-saffron">Order confirmed</p>
        <h1 className="mt-4 font-display text-4xl">Thank you!</h1>
        <p className="mt-4 text-cream/70">Your order number is</p>
        <p className="mt-2 font-mono text-2xl text-saffron">{confirmedOrder.orderNumber}</p>
        <button
          onClick={() => navigate(user ? '/dashboard/orders' : '/')}
          className="mt-10 rounded-full bg-saffron px-6 py-3 font-semibold text-ink"
        >
          {user ? 'View my orders' : 'Back to home'}
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">Checkout</p>
      <h1 className="mt-2 font-display text-4xl">Review your order</h1>

      <ul className="mt-8 space-y-3 border-t border-cream/10 pt-6">
        {items.map((item) => (
          <li key={item.key} className="flex justify-between text-cream/80">
            <span>
              {item.qty}× {item.name}
            </span>
            <span>${(item.unitPrice * item.qty).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-cream/10 pt-4 font-display text-lg">
        <span>Subtotal</span>
        <span className="text-saffron">${subtotal.toFixed(2)}</span>
      </div>

      {!checkoutData ? (
        <form onSubmit={handleCreateOrder} className="mt-10 space-y-6 border-t border-cream/10 pt-8">
          {!user && (
            <div>
              <h3 className="text-sm uppercase tracking-wide text-cream/50">Your details</h3>
              <p className="mt-1 text-xs text-cream/50">
                Checking out as a guest —{' '}
                <Link to="/login" className="text-saffron underline-offset-4 hover:underline">
                  log in
                </Link>{' '}
                to earn loyalty points and track orders.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Full name"
                  aria-label="Full name"
                  className="w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email"
                  className="w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
                />
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm uppercase tracking-wide text-cream/50">Fulfillment</h3>
            <div className="mt-3 flex gap-2">
              {['pickup', 'delivery', 'dine-in'].map((option) => (
                <button
                  type="button"
                  key={option}
                  onClick={() => setFulfillment(option)}
                  className={`rounded-full px-4 py-2 text-sm capitalize ${fulfillment === option ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {fulfillment === 'delivery' && (
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Delivery address"
              className="w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
            />
          )}

          {fulfillment === 'dine-in' && upcomingReservations.length > 0 && (
            <div>
              <h3 className="text-sm uppercase tracking-wide text-cream/50">Link to a reservation (optional)</h3>
              <select
                value={reservationId}
                onChange={(e) => setReservationId(e.target.value)}
                aria-label="Link to a reservation"
                className="mt-3 w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm"
              >
                <option value="">No reservation</option>
                {upcomingReservations.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.date} at {r.time} · {r.guests} guests
                  </option>
                ))}
              </select>
            </div>
          )}

          {user && (
          <div>
            <input
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value)
                setCouponResult(null)
              }}
              onBlur={() => {
                if (!couponCode) return
                validateCoupon.mutate(
                  { code: couponCode, subtotal },
                  {
                    onSuccess: (result) => {
                      setCouponResult(result)
                      if (result.valid) toast.success('Coupon applied')
                    },
                    onError: () => setCouponResult({ valid: false, message: 'Could not check that code' }),
                  },
                )
              }}
              placeholder="Coupon code"
              className="w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
            />
            {validateCoupon.isPending && <p className="mt-2 text-xs text-cream/60">Checking…</p>}
            {couponResult && !validateCoupon.isPending && (
              <p className={`mt-2 text-xs ${couponResult.valid ? 'text-sage' : 'text-red-400'}`}>
                {couponResult.valid ? `$${couponResult.discount.toFixed(2)} off applied` : couponResult.message}
              </p>
            )}
          </div>
          )}

          {user?.loyaltyPoints >= 100 && (
            <label className="flex items-center gap-3 text-sm text-cream/80">
              <input
                type="checkbox"
                checked={useLoyaltyPoints}
                onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
              />
              Redeem loyalty points ({user.loyaltyPoints} available)
            </label>
          )}

          {formError && <p className="text-sm text-red-400">{formError}</p>}

          <button
            type="submit"
            disabled={createOrder.isPending}
            className="w-full rounded-full bg-saffron px-6 py-3 font-semibold text-ink disabled:opacity-50"
          >
            {createOrder.isPending ? 'Preparing checkout…' : 'Continue to payment'}
          </button>
        </form>
      ) : (
        <div className="mt-10 border-t border-cream/10 pt-8">
          <div className="mb-6 flex justify-between font-display text-lg">
            <span>Total</span>
            <span className="text-saffron">${checkoutData.total.toFixed(2)}</span>
          </div>
          <Elements stripe={stripePromise} options={{ clientSecret: checkoutData.clientSecret, appearance }}>
            <PaymentForm
              onSuccess={() => {
                clear()
                setConfirmedOrder(checkoutData)
                toast.success('Order placed!')
              }}
            />
          </Elements>
        </div>
      )}
    </main>
  )
}
