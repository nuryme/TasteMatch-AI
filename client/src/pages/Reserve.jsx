// Self-service booking (date/time/guests, slot logic, admin queue) lands in Build Order
// step 7. Until then this is an honest contact page rather than a form with nowhere to send.
export default function Reserve() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">Reservations</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Book a table</h1>
      <p className="mt-6 text-lg text-cream/70">
        Online booking is on its way. For now, reserve your table by phone and we&apos;ll take care
        of the rest.
      </p>

      <dl className="mt-10 space-y-4 border-t border-cream/10 pt-8 text-cream/80">
        <div className="flex justify-between border-b border-cream/10 pb-4">
          <dt>Phone</dt>
          <dd>(555) 019-2837</dd>
        </div>
        <div className="flex justify-between border-b border-cream/10 pb-4">
          <dt>Hours</dt>
          <dd>Daily, 11am – 11pm</dd>
        </div>
        <div className="flex justify-between pb-4">
          <dt>Address</dt>
          <dd>123 Saffron Lane, City</dd>
        </div>
      </dl>
    </main>
  )
}
