const values = [
  { title: 'Halal-friendly, always', body: 'Every dish is prepared with halal-friendly ingredients and clearly labeled.' },
  { title: 'Full transparency', body: 'Allergens, diet tags, and nutrition on every dish — no surprises.' },
  { title: 'Fusion, done properly', body: 'Bangladeshi heritage recipes alongside modern American comfort food.' },
]

export default function About() {
  return (
    <main>
      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-sm uppercase tracking-[0.3em] text-saffron">Our Story</p>
        <h1 className="mt-2 font-display text-4xl md:text-5xl">About Saffron House</h1>
        <p className="mt-6 text-lg text-cream/70">
          Saffron House began with a simple idea: halal-friendly food doesn&apos;t have to choose
          between tradition and craft. We blend Bangladeshi spice heritage with modern technique —
          slow-cooked biryanis next to wood-fired pizza, kacchi alongside grilled salmon.
        </p>
        <p className="mt-4 text-lg text-cream/70">
          Every dish on our menu is halal-friendly by default, with full ingredient, allergen, and
          nutrition transparency — because knowing what&apos;s on your plate shouldn&apos;t require
          guesswork.
        </p>
      </section>
      <section className="border-t border-cream/10 px-6 py-16">
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
          {values.map((v) => (
            <div key={v.title}>
              <h2 className="font-display text-xl">{v.title}</h2>
              <p className="mt-2 text-sm text-cream/60">{v.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
