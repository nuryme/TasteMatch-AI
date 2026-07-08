import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useMyOrders, useCancelOrder } from '../../api/orders.js'
import { useCart } from '../../context/CartProvider.jsx'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import ReviewForm, { hasReviewedLocally } from '../../features/reviews/ReviewForm.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const STATUS_LABEL = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid',
  preparing: 'Preparing',
  ready: 'Ready',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const CANCELLABLE = ['pending_payment', 'paid']

export default function MyOrders() {
  const { data: orders = [], isLoading } = useMyOrders()
  const cancelOrder = useCancelOrder()
  const { addItem } = useCart()
  const pager = usePagination(orders)
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(new Set())

  const reorder = (order) => {
    for (const item of order.items) {
      addItem(
        { menuItemId: item.menuItemId, name: item.name, unitPrice: item.unitPrice, customizations: item.customizations || [] },
        item.qty,
      )
    }
    navigate('/checkout')
  }

  const pendingReviews = orders
    .filter((o) => o.status === 'completed')
    .flatMap((o) => o.items.map((item) => ({ order: o, item })))
    .filter(
      ({ order, item }) =>
        !hasReviewedLocally(order._id, item.menuItemId) && !dismissed.has(`${order._id}:${item.menuItemId}`),
    )

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">My orders</p>
      <h1 className="font-display text-4xl">Order history</h1>

      {isLoading ? (
        <div className="mt-8"><SkeletonRows count={4} className="h-24" /></div>
      ) : orders.length === 0 ? (
        <p className="mt-6 text-cream/60">No orders yet.</p>
      ) : (
        <>
        <div className="mt-8 flex justify-end">
          <PageSizeSelect {...pager} />
        </div>
        <ul className="mt-4 space-y-4">
          {pager.pageItems.map((order) => (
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
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => reorder(order)}
                  className="rounded-full border border-saffron px-4 py-1.5 text-xs text-saffron"
                >
                  Reorder
                </button>
                {CANCELLABLE.includes(order.status) && (
                  <button
                    onClick={() =>
                      cancelOrder.mutate(order._id, {
                        onSuccess: () => toast.success('Order cancelled'),
                        onError: (err) => toast.error(err.response?.data?.message || 'Could not cancel'),
                      })
                    }
                    disabled={cancelOrder.isPending}
                    className="rounded-full border border-cream/20 px-4 py-1.5 text-xs text-cream/70 hover:border-red-400/60 hover:text-red-300 disabled:opacity-50"
                  >
                    Cancel order
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <PaginationControls {...pager} />
        </>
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
    </main>
  )
}
