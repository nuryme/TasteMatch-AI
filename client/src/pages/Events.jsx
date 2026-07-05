// Sample/placeholder event copy — swap for real event data (or a backend-driven events
// list) once the restaurant has actual events to publish.
const events = [
  {
    name: 'Weekend Brunch Buffet',
    when: 'Every Saturday & Sunday, 10am – 1pm',
    body: 'Unlimited brunch favorites — biryani, pancakes, fresh juices — one price.',
  },
  {
    name: 'Live Qawwali Night',
    when: 'First Friday of the month, 8pm',
    body: "An evening of live Sufi qawwali music alongside our chef's tasting menu.",
  },
  {
    name: 'Eid Feast',
    when: 'Seasonal — check back for dates',
    body: 'A special multi-course halal feast to celebrate Eid with family and friends.',
  },
]

export default function Events() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">What&apos;s On</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Events at Saffron House</h1>
      <p className="mt-4 max-w-xl text-cream/70">
        From weekend brunches to seasonal feasts — here&apos;s what&apos;s coming up.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {events.map((e) => (
          <div key={e.name} className="rounded-xl border border-cream/10 bg-ink-soft p-6">
            <p className="text-xs uppercase tracking-wide text-saffron">{e.when}</p>
            <h2 className="mt-2 font-display text-2xl">{e.name}</h2>
            <p className="mt-3 text-sm text-cream/60">{e.body}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
