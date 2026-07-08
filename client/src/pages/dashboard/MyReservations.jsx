import { Link } from 'react-router-dom'
import { useMyReservations } from '../../api/reservations.js'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const RESERVATION_STATUS_LABEL = {
  pending: 'Pending confirmation',
  confirmed: 'Confirmed',
  declined: 'Declined',
  seated: 'Seated',
  'no-show': 'No-show',
}

export default function MyReservations() {
  const { data: reservations = [], isLoading } = useMyReservations()

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Reservations</p>
      <h1 className="font-display text-4xl">Your reservations</h1>

      {isLoading ? (
        <div className="mt-8"><SkeletonRows count={3} className="h-20" /></div>
      ) : reservations.length === 0 ? (
        <p className="mt-6 text-cream/60">
          No reservations yet.{' '}
          <Link to="/reserve" className="text-saffron underline-offset-4 hover:underline">
            Book a table
          </Link>
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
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
    </main>
  )
}
