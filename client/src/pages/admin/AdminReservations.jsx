import { toast } from 'sonner'
import { useAdminReservations, useUpdateReservationStatus } from '../../api/reservations.js'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const STATUSES = ['pending', 'confirmed', 'declined', 'seated', 'no-show']

export default function AdminReservations() {
  const { data: reservations = [], isLoading } = useAdminReservations()
  const updateStatus = useUpdateReservationStatus()
  const pager = usePagination(reservations)

  if (isLoading) return <SkeletonRows count={5} className="h-20" />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Reservations</h1>
        <PageSizeSelect {...pager} />
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-cream/50">
            <tr className="border-b border-cream/10">
              <th className="py-3 pr-4">When</th>
              <th className="py-3 pr-4">Guest</th>
              <th className="py-3 pr-4">Guests</th>
              <th className="py-3 pr-4">Notes</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4" />
            </tr>
          </thead>
          <tbody>
            {pager.pageItems.map((r) => (
              <tr key={r._id} className="border-b border-cream/5 text-cream/80">
                <td className="py-3 pr-4">
                  {r.date} {r.time}
                </td>
                <td className="py-3 pr-4">
                  {r.name}
                  <div className="text-xs text-cream/60">{r.phone}</div>
                </td>
                <td className="py-3 pr-4">{r.guests}</td>
                <td className="py-3 pr-4 max-w-xs truncate text-cream/50">{r.specialRequests}</td>
                <td className="py-3 pr-4">
                  <select
                    value={r.status}
                    onChange={(e) =>
                      updateStatus.mutate(
                        { id: r._id, status: e.target.value },
                        { onSuccess: () => toast.success('Reservation status updated') },
                      )
                    }
                    aria-label={`Status for ${r.name}'s reservation`}
                    className="rounded-lg border border-cream/20 bg-ink px-2 py-1 text-xs capitalize"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 pr-4">
                  {r.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          updateStatus.mutate(
                            { id: r._id, status: 'confirmed' },
                            { onSuccess: () => toast.success('Reservation confirmed') },
                          )
                        }
                        className="rounded-full border border-sage px-3 py-1 text-xs text-sage"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() =>
                          updateStatus.mutate(
                            { id: r._id, status: 'declined' },
                            { onSuccess: () => toast.success('Reservation declined') },
                          )
                        }
                        className="rounded-full border border-cream/30 px-3 py-1 text-xs text-cream/60"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reservations.length === 0 && <p className="mt-6 text-cream/60">No reservations yet.</p>}
        <PaginationControls {...pager} />
      </div>
    </div>
  )
}
