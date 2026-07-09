import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthProvider.jsx'
import { useSlots, useCreateReservation } from '../api/reservations.js'

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export default function Reserve() {
  const { user } = useAuth()
  const [date, setDate] = useState(todayISO)
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    email: user?.email || '',
    time: '',
    guests: 2,
    specialRequests: '',
  })
  const [confirmed, setConfirmed] = useState(null)
  const [error, setError] = useState('')

  const { data: slots = [], isLoading: slotsLoading } = useSlots(date)
  const createReservation = useCreateReservation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.time) {
      setError('Please choose a time.')
      return
    }
    try {
      const reservation = await createReservation.mutateAsync({ ...form, date, guests: Number(form.guests) })
      setConfirmed(reservation)
      toast.success('Table booked!')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not book that table.')
    }
  }

  if (confirmed) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-saffron">Reservation received</p>
        <h1 className="mt-4 font-display text-4xl">See you soon, {confirmed.name}!</h1>
        <p className="mt-4 text-cream/70">
          {confirmed.date} at {confirmed.time} for {confirmed.guests} guests. We&apos;ll confirm shortly by phone or email.
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">Reservations</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Book a table</h1>
      <p className="mt-6 text-cream/70">Daily, 11am – 11pm · (555) 019-2837 · 123 Saffron Lane, City</p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-6 border-t border-cream/10 pt-8">
        <div className="grid grid-cols-2 gap-4">
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Full name"
            className="col-span-2 rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
          />
          <input
            required
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="Phone"
            className="rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="Email (optional)"
            className="rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            required
            min={todayISO()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setForm((f) => ({ ...f, time: '' }))
            }}
            className="rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm"
          />
          <input
            type="number"
            min="1"
            required
            value={form.guests}
            onChange={(e) => setForm((f) => ({ ...f, guests: e.target.value }))}
            placeholder="Guests"
            className="rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
          />
        </div>

        <div>
          <h3 className="text-sm uppercase tracking-wide text-cream/50">Time</h3>
          {slotsLoading ? (
            <p className="mt-3 text-sm text-cream/50">Loading times…</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.time}
                  disabled={!s.available}
                  onClick={() => setForm((f) => ({ ...f, time: s.time }))}
                  className={`rounded-full px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-30 ${
                    form.time === s.time ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'
                  }`}
                >
                  {s.time}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          value={form.specialRequests}
          onChange={(e) => setForm((f) => ({ ...f, specialRequests: e.target.value }))}
          placeholder="Special requests (optional)"
          rows={3}
          className="w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={createReservation.isPending}
          className="w-full rounded-full bg-saffron px-6 py-3 font-semibold text-ink disabled:opacity-50"
        >
          {createReservation.isPending ? 'Booking…' : 'Book table'}
        </button>
      </form>
    </main>
  )
}
