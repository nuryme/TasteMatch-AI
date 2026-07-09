import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthProvider.jsx'
import { useLoyalty, useRedeemLoyalty } from '../../api/loyalty.js'

const LOYALTY_LABEL = { earn: 'Earned', redeem: 'Redeemed', birthday: 'Birthday bonus', referral: 'Referral bonus' }

export default function LoyaltyPage() {
  const { user } = useAuth()
  const { data: loyalty } = useLoyalty()
  const redeemLoyalty = useRedeemLoyalty()
  const [redeemedCode, setRedeemedCode] = useState(null)

  const points = loyalty?.points ?? user.loyaltyPoints

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Loyalty</p>
      <h1 className="font-display text-4xl">Rewards</h1>

      <div className="mt-8 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <div className="flex items-center justify-between">
          <p className="text-cream/80">
            <span className="text-2xl text-saffron">{points}</span> points
          </p>
          <button
            onClick={() =>
              redeemLoyalty.mutate(undefined, {
                onSuccess: (c) => {
                  setRedeemedCode(c.code)
                  toast.success(`Coupon ${c.code} added!`)
                },
              })
            }
            disabled={points < 100 || redeemLoyalty.isPending}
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
      <p className="mt-4 text-sm text-cream/50">Earn 1 point per $1 spent. 100 points = a $5 coupon.</p>
    </main>
  )
}
