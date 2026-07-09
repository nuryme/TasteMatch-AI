import { toast } from 'sonner'
import { useAdminOrders, useUpdateOrderStatus } from '../../api/orders.js'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const STATUSES = ['pending_payment', 'paid', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled']
const NEXT_STATUS = {
  paid: 'preparing',
  preparing: 'ready',
  ready: 'out_for_delivery',
  out_for_delivery: 'completed',
}

export default function AdminOrders() {
  const { data: orders = [], isLoading } = useAdminOrders()
  const updateStatus = useUpdateOrderStatus()
  const pager = usePagination(orders)

  if (isLoading) return <SkeletonRows count={5} className="h-24" />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Orders</h1>
        <PageSizeSelect {...pager} />
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-cream/50">
            <tr className="border-b border-cream/10">
              <th className="py-3 pr-4">Order</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Fulfillment</th>
              <th className="py-3 pr-4">Total</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4" />
            </tr>
          </thead>
          <tbody>
            {pager.pageItems.map((order) => {
              const next = NEXT_STATUS[order.status]
              return (
                <tr key={order._id} className="border-b border-cream/5 text-cream/80">
                  <td className="py-3 pr-4 font-mono">{order.orderNumber}</td>
                  <td className="py-3 pr-4">{order.userId?.email || '—'}</td>
                  <td className="py-3 pr-4 capitalize">{order.fulfillment}</td>
                  <td className="py-3 pr-4 text-saffron">${order.total.toFixed(2)}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus.mutate(
                          { id: order._id, status: e.target.value },
                          { onSuccess: () => toast.success('Order status updated') },
                        )
                      }
                      aria-label={`Status for order ${order.orderNumber}`}
                      className="rounded-lg border border-cream/20 bg-ink px-2 py-1 text-xs capitalize"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    {next && (
                      <button
                        onClick={() =>
                          updateStatus.mutate(
                            { id: order._id, status: next },
                            { onSuccess: () => toast.success('Order status updated') },
                          )
                        }
                        className="rounded-full border border-sage px-3 py-1 text-xs text-sage"
                      >
                        Advance →
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {orders.length === 0 && <p className="mt-6 text-cream/60">No orders yet.</p>}
        <PaginationControls {...pager} />
      </div>
    </div>
  )
}
