import { useAdminReviews, useToggleReviewApproval } from '../../api/reviews.js'

export default function AdminReviews() {
  const { data: reviews = [], isLoading } = useAdminReviews()
  const toggleApproval = useToggleReviewApproval()

  if (isLoading) return <p className="text-cream/60">Loading reviews…</p>

  return (
    <div>
      <h1 className="font-display text-3xl">Reviews</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-cream/50">
            <tr className="border-b border-cream/10">
              <th className="py-3 pr-4">Dish</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Rating</th>
              <th className="py-3 pr-4">Text</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4" />
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id} className="border-b border-cream/5 text-cream/80">
                <td className="py-3 pr-4">{r.menuItemId?.name || 'Restaurant'}</td>
                <td className="py-3 pr-4">{r.userId?.name || r.userId?.email || '—'}</td>
                <td className="py-3 pr-4 text-saffron">{'★'.repeat(r.rating)}</td>
                <td className="py-3 pr-4 max-w-xs truncate text-cream/50">{r.text}</td>
                <td className="py-3 pr-4">{r.isApproved ? 'Visible' : 'Hidden'}</td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => toggleApproval.mutate({ id: r._id, isApproved: !r.isApproved })}
                    className="rounded-full border border-cream/30 px-3 py-1 text-xs text-cream/70"
                  >
                    {r.isApproved ? 'Hide' : 'Show'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reviews.length === 0 && <p className="mt-6 text-cream/60">No reviews yet.</p>}
      </div>
    </div>
  )
}
