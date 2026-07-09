import { toast } from 'sonner'
import { useAdminReviews, useToggleReviewApproval } from '../../api/reviews.js'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

export default function AdminReviews() {
  const { data: reviews = [], isLoading } = useAdminReviews()
  const toggleApproval = useToggleReviewApproval()
  const pager = usePagination(reviews)

  if (isLoading) return <SkeletonRows count={5} className="h-20" />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Reviews</h1>
        <PageSizeSelect {...pager} />
      </div>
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
            {pager.pageItems.map((r) => (
              <tr key={r._id} className="border-b border-cream/5 text-cream/80">
                <td className="py-3 pr-4">{r.menuItemId?.name || 'Restaurant'}</td>
                <td className="py-3 pr-4">{r.userId?.name || r.userId?.email || '—'}</td>
                <td className="py-3 pr-4 text-saffron">{'★'.repeat(r.rating)}</td>
                <td className="py-3 pr-4 max-w-xs truncate text-cream/50">{r.text}</td>
                <td className="py-3 pr-4">{r.isApproved ? 'Visible' : 'Hidden'}</td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() =>
                      toggleApproval.mutate(
                        { id: r._id, isApproved: !r.isApproved },
                        { onSuccess: () => toast.success(r.isApproved ? 'Review hidden' : 'Review shown') },
                      )
                    }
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
        <PaginationControls {...pager} />
      </div>
    </div>
  )
}
