import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useMenuItems } from '../api/menu.js'
import { useHomeRecommendation } from '../api/ai.js'
import { useReviews } from '../api/reviews.js'
import { useAuth } from '../context/AuthProvider.jsx'

const restaurantJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Saffron House',
  servesCuisine: 'Halal-friendly fusion',
  address: { '@type': 'PostalAddress', streetAddress: '123 Saffron Lane', addressLocality: 'City' },
  telephone: '(555) 019-2837',
  openingHours: 'Mo-Su 11:00-23:00',
}

function DishStrip({ title, items }) {
  if (!items.length) return null
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <h2 className="font-display text-3xl md:text-4xl">{title}</h2>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item._id}
            to={`/menu/${item.slug}`}
            className="group overflow-hidden rounded-xl border border-cream/10 bg-ink-soft transition-colors hover:border-saffron/50"
          >
            <div className="aspect-4/3 overflow-hidden bg-ink">
              <img
                src={item.images?.[0]}
                alt={item.name}
                loading="lazy"
                width={400}
                height={300}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg">{item.name}</h3>
                <span className="whitespace-nowrap text-saffron">${item.price.toFixed(2)}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-cream/60">{item.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function PersonalizedBlock() {
  const { user } = useAuth()
  const { data } = useHomeRecommendation()
  const { data: menuItems = [] } = useMenuItems({})
  const dish = menuItems.find((i) => i._id === data?.menuItemId)
  if (!user || !data?.menuItemId || !dish) return null

  return (
    <section className="mx-auto max-w-3xl px-6 py-10">
      <div className="rounded-xl border border-saffron/30 bg-ink-soft p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-saffron">Welcome back</p>
        <p className="mt-3 text-lg text-cream/80">{data.message}</p>
        <Link to={`/menu/${dish.slug}`} className="mt-4 inline-block text-sm text-saffron underline">
          View dish →
        </Link>
      </div>
    </section>
  )
}

function ReviewHighlights() {
  const { data: reviews = [] } = useReviews(null)
  const highlights = reviews.filter((r) => r.rating >= 4 && r.text).slice(0, 3)
  if (highlights.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <h2 className="font-display text-3xl md:text-4xl">What guests are saying</h2>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {highlights.map((r) => (
          <div key={r._id} className="rounded-xl border border-cream/10 bg-ink-soft p-6">
            <span className="text-saffron">{'★'.repeat(r.rating)}</span>
            <p className="mt-3 text-cream/80">&ldquo;{r.text}&rdquo;</p>
            <p className="mt-3 text-sm text-cream/60">{r.userId?.name || 'Guest'}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { data: signature = [] } = useMenuItems({ isSignature: 'true', limit: 3 })
  const { data: chefsPicks = [] } = useMenuItems({ isChefsPick: 'true', limit: 3 })

  return (
    <main>
      <Helmet>
        <title>Saffron House — Modern Halal-Friendly Fusion</title>
        <meta
          name="description"
          content="Saffron House — modern halal-friendly fusion. Find your perfect meal with our AI food assistant."
        />
        <meta property="og:title" content="Saffron House" />
        <meta
          property="og:description"
          content="Modern halal-friendly fusion. Our AI food assistant finds the perfect dish for your craving, budget, and diet."
        />
        <meta property="og:type" content="restaurant.restaurant" />
        <script type="application/ld+json">{JSON.stringify(restaurantJsonLd)}</script>
      </Helmet>
      <div className="flex min-h-[calc(100vh-5rem)] items-center">
        <section className="mx-auto max-w-3xl px-6 py-24">
          <p className="mb-6 text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
          <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-tight">
            What are you in the mood for today?
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/70">
            Modern halal-friendly fusion. Our AI food assistant finds the perfect dish for your
            craving, budget, and diet.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/assistant" className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink">
              Ask our AI assistant
            </Link>
            <Link to="/menu" className="rounded-full border border-cream/20 px-6 py-3 text-cream">
              Browse menu
            </Link>
            <Link to="/reserve" className="rounded-full border border-sage px-6 py-3 text-sage">
              Reserve a table
            </Link>
          </div>
        </section>
      </div>

      <PersonalizedBlock />

      <DishStrip title="Signature dishes" items={signature} />
      <DishStrip title="Chef's picks" items={chefsPicks} />
      <ReviewHighlights />

      <section className="border-t border-cream/10 bg-ink-soft/40">
        <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
          <h2 className="font-display text-3xl md:text-4xl">Visit us</h2>
          <dl className="mt-10 space-y-4 text-cream/80">
            <div className="flex justify-between border-b border-cream/10 pb-4">
              <dt>Hours</dt>
              <dd>Daily, 11am – 11pm</dd>
            </div>
            <div className="flex justify-between border-b border-cream/10 pb-4">
              <dt>Phone</dt>
              <dd>(555) 019-2837</dd>
            </div>
            <div className="flex justify-between pb-4">
              <dt>Address</dt>
              <dd>123 Saffron Lane, City</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  )
}
