import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider.jsx'
import { useMyOrders } from '../api/orders.js'
import { useMyReservations } from '../api/reservations.js'
import { useLoyalty, useRedeemLoyalty } from '../api/loyalty.js'
import ReviewForm, { hasReviewedLocally } from '../features/reviews/ReviewForm.jsx'

const LOYALTY_LABEL = { earn: 'Earned', redeem: 'Redeemed', birthday: 'Birthday bonus', referral: 'Referral bonus' }

const RESERVATION_STATUS_LABEL = {
  pending: 'Pending confirmation',
  confirmed: 'Confirmed',
  declined: 'Declined',
  seated: 'Seated',
  'no-show': 'No-show',
}

const STATUS_LABEL = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid',
  preparing: 'Preparing',
  ready: 'Ready',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export default function Account() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { data: orders = [], isLoading } = useMyOrders()
  const { data: reservations = [], isLoading: reservationsLoading } = useMyReservations()
  const { data: loyalty } = useLoyalty()
  const redeemLoyalty = useRedeemLoyalty()
  const [dismissed, setDismissed] = useState(new Set())
  const [redeemedCode, setRedeemedCode] = useState(null)
  const [copied, setCopied] = useState(false)

  const referralLink = `${window.location.origin}/register?ref=${user.referralCode}`

  const pendingReviews = orders
    .filter((o) => o.status === 'completed')
    .flatMap((o) => o.items.map((item) => ({ order: o, item })))
    .filter(
      ({ order, item }) =>
        !hasReviewedLocally(order._id, item.menuItemId) && !dismissed.has(`${order._id}:${item.menuItemId}`),
    )

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Your account</p>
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
          <dd className="capitalize">{user.role}</dd>
        </div>
      </dl>

      <h2 className="mt-12 font-display text-2xl">Loyalty</h2>
      <div className="mt-4 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <div className="flex items-center justify-between">
          <p className="text-cream/80">
            <span className="text-2xl text-saffron">{loyalty?.points ?? user.loyaltyPoints}</span> points
          </p>
          <button
            onClick={() => redeemLoyalty.mutate(undefined, { onSuccess: (c) => setRedeemedCode(c.code) })}
            disabled={(loyalty?.points ?? user.loyaltyPoints) < 100 || redeemLoyalty.isPending}
            className="rounded-full border border-saffron px-4 py-2 text-sm text-saffron disabled:opacity-40"
          >
            Redeem 100 pts for $5
          </button>
        </div>
        {redeemedCode && (
          <p className="mt-3 text-sm text-sage">
            Coupon <span className="font-mono">{redeemedCode}</span> added — use it at checkout.
          </p>
        )}
        {loyalty?.history?.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-cream/10 pt-4 text-sm">
            {loyalty.history.map((h) => (
              <li key={h._id} className="flex justify-between text-cream/60">
                <span>{LOYALTY_LABEL[h.type] || h.type}</span>
                <span className={h.points >= 0 ? 'text-sage' : 'text-cream/60'}>
                  {h.points >= 0 ? '+' : ''}
                  {h.points}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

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

      <h2 className="mt-12 font-display text-2xl">Your orders</h2>
      {isLoading ? (
        <p className="mt-4 text-cream/60">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-cream/60">No orders yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((order) => (
            <li key={order._id} className="rounded-xl border border-cream/10 bg-ink-soft p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-cream/50">{order.orderNumber}</p>
                  <p className="mt-1 text-cream/80">{order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
                </div>
                <div className="text-right">
                  <p className="text-saffron">${order.total.toFixed(2)}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-sage">{STATUS_LABEL[order.status]}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pendingReviews.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-2xl">Write a review</h2>
          <div className="mt-4 space-y-4">
            {pendingReviews.map(({ order, item }) => (
              <div key={`${order._id}:${item.menuItemId}`}>
                <p className="text-sm text-cream/50">
                  {item.name} · {order.orderNumber}
                </p>
                <ReviewForm
                  orderId={order._id}
                  menuItemId={item.menuItemId}
                  prompt={`How was the ${item.name}?`}
                  onDone={() => setDismissed((prev) => new Set(prev).add(`${order._id}:${item.menuItemId}`))}
                />
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-12 font-display text-2xl">Your reservations</h2>
      {reservationsLoading ? (
        <p className="mt-4 text-cream/60">Loading reservations…</p>
      ) : reservations.length === 0 ? (
        <p className="mt-4 text-cream/60">No reservations yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {reservations.map((r) => (
            <li key={r._id} className="rounded-xl border border-cream/10 bg-ink-soft p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-cream/80">
                    {r.date} at {r.time}
                  </p>
                  <p className="mt-1 text-sm text-cream/50">{r.guests} guests</p>
                </div>
                <p className="text-xs uppercase tracking-wide text-sage">{RESERVATION_STATUS_LABEL[r.status]}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={async () => {
          await logout()
          navigate('/')
        }}
        className="mt-12 w-full rounded-full border border-cream/20 py-3 text-cream hover:border-saffron"
      >
        Sign out
      </button>
    </main>
  )
}
