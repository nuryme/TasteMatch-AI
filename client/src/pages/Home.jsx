// Temporary scaffold page: proves palette + type pairing render. Replaced in Build Order step 4.
export default function Home() {
  return (
    <main className="flex min-h-screen items-center">
      <section className="mx-auto max-w-3xl px-6 py-24">
        <p className="mb-6 text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
        <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-tight">
          What are you in the mood for today?
        </h1>
        <p className="mt-6 max-w-xl text-lg text-cream/70">
          Modern halal-friendly fusion. Our AI food assistant finds the perfect dish for your
          craving, budget, and diet.
        </p>
        <div className="mt-10 flex gap-4">
          <span className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink">
            Ask the assistant
          </span>
          <span className="rounded-full border border-sage px-6 py-3 text-sage">Browse menu</span>
        </div>
      </section>
    </main>
  )
}
