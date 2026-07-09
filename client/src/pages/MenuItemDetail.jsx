import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { toast } from 'sonner'
import { useMenuItem, useMenuItems } from '../api/menu.js'
import { useUpsell, useReviewSummary } from '../api/ai.js'
import { useReviews } from '../api/reviews.js'
import { useMyOrders } from '../api/orders.js'
import { useAuth } from '../context/AuthProvider.jsx'
import { useCart } from '../context/CartProvider.jsx'
import ReviewForm, { hasReviewedLocally } from '../features/reviews/ReviewForm.jsx'
import { useUpdateMe } from '../api/users.js'
import { cld } from '../lib/cloudinary.js'
import { Skeleton } from '../components/ui/Skeleton.jsx'

function FavoriteButton({ menuItemId }) {
  const { user } = useAuth()
  const updateMe = useUpdateMe()
  if (!user) return null

  const favorites = (user.favorites || []).map(String)
  const isFavorite = favorites.includes(menuItemId)
  const toggle = () =>
    updateMe.mutate(
      { favorites: isFavorite ? favorites.filter((f) => f !== menuItemId) : [...favorites, menuItemId] },
      { onSuccess: () => toast.success(isFavorite ? 'Removed from favorites' : 'Saved to favorites') },
    )

  return (
    <button
      onClick={toggle}
      disabled={updateMe.isPending}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
      className={`text-4xl leading-none transition-colors ${isFavorite ? 'text-saffron' : 'text-cream/40 hover:text-saffron'}`}
    >
      {isFavorite ? '♥' : '♡'}
    </button>
  )
}

function ReviewsSection({ menuItemId }) {
  const { user } = useAuth()
  const { data: reviews = [] } = useReviews(menuItemId)
  const { data: summary } = useReviewSummary(menuItemId)
  const { data: orders = [] } = useMyOrders()
  const [dismissed, setDismissed] = useState(false)

  const eligibleOrder = user
    ? orders.find(
        (o) =>
          o.status === 'completed' &&
          o.items.some((i) => String(i.menuItemId) === menuItemId) &&
          !hasReviewedLocally(o._id, menuItemId),
      )
    : null

  return (
    <div className="mt-10 border-t border-cream/10 pt-8">
      <h2 className="text-sm uppercase tracking-wide text-cream/50">Reviews</h2>

      {summary?.loves?.length > 0 && (
        <div className="mt-4 rounded-xl border border-saffron/30 bg-ink-soft p-5">
          <p className="text-xs uppercase tracking-wide text-saffron">What customers love</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-cream/80">
            {summary.loves.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          {summary.complaint && <p className="mt-2 text-sm text-cream/50">Heads up: {summary.complaint}</p>}
        </div>
      )}

      {eligibleOrder && !dismissed && (
        <ReviewForm orderId={eligibleOrder._id} menuItemId={menuItemId} onDone={() => setDismissed(true)} />
      )}

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-cream/50">No reviews yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {reviews.map((r) => (
            <li key={r._id} className="border-b border-cream/10 pb-4">
              <div className="flex items-center justify-between">
                <span className="text-saffron">{'★'.repeat(r.rating)}</span>
                <span className="text-xs text-cream/60">{r.userId?.name || 'Guest'}</span>
              </div>
              {r.text && <p className="mt-1 text-sm text-cream/70">{r.text}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function UpsellStrip({ menuItemId }) {
  const { data } = useUpsell(menuItemId)
  const { data: menuItems = [] } = useMenuItems({})
  const { addItem } = useCart()

  const picks = useMemo(() => {
    if (!data?.picks) return []
    const byId = new Map(menuItems.map((i) => [i._id, i]))
    return data.picks.map((p) => ({ ...p, item: byId.get(p.id) })).filter((p) => p.item)
  }, [data, menuItems])

  if (picks.length === 0) return null

  return (
    <div className="mt-10 border-t border-cream/10 pt-8">
      <h2 className="text-sm uppercase tracking-wide text-cream/50">Goes well with</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {picks.map(({ item, hook }) => (
          <div key={item._id} className="flex flex-col rounded-xl border border-cream/10 bg-ink-soft p-4">
            {/* fixed-height rows so every card's name/hook/button align across the row */}
            <div className="flex h-12 items-start justify-between gap-2">
              <p className="line-clamp-2 font-display">{item.name}</p>
              <span className="whitespace-nowrap text-sm text-saffron">${item.price.toFixed(2)}</span>
            </div>
            <p className="mt-1 line-clamp-2 h-8 text-xs text-cream/50">{hook}</p>
            <button
              onClick={() =>
                addItem({ menuItemId: item._id, slug: item.slug, name: item.name, image: item.images?.[0], unitPrice: item.price })
              }
              className="mt-4 w-full rounded-full border border-saffron px-3 py-1.5 text-xs text-saffron"
            >
              Add to cart
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MenuItemDetail() {
  const { slug } = useParams()
  const { data: item, isLoading, isError } = useMenuItem(slug)
  const { addItem } = useCart()
  const [selected, setSelected] = useState({})
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const customizations = useMemo(() => item?.customizations || [], [item])

  const unitPrice = useMemo(() => {
    if (!item) return 0
    const delta = customizations.reduce((sum, group) => {
      const chosenLabel = selected[group.name] ?? group.options[0]?.label
      const option = group.options.find((o) => o.label === chosenLabel)
      return sum + (option?.priceDelta || 0)
    }, 0)
    return item.price + delta
  }, [item, selected, customizations])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="mt-8 h-10 w-2/3" />
        <Skeleton className="mt-4 h-5 w-full" />
        <Skeleton className="mt-2 h-5 w-4/5" />
      </div>
    )
  }
  if (isError || !item) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-cream/60">We couldn&apos;t find that dish.</p>
        <Link to="/menu" className="mt-4 inline-block text-saffron underline-offset-4 hover:underline">
          Back to menu
        </Link>
      </div>
    )
  }

  const handleAddToCart = () => {
    addItem(
      {
        menuItemId: item._id,
        slug: item.slug,
        name: item.name,
        image: item.images?.[0],
        unitPrice,
        customizations: customizations.map((group) => ({
          name: group.name,
          option: selected[group.name] ?? group.options[0]?.label,
        })),
      },
      qty,
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const itemJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MenuItem',
    name: item.name,
    description: item.description,
    image: item.images?.[0],
    offers: { '@type': 'Offer', price: item.price, priceCurrency: 'USD' },
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Helmet>
        <title>{item.name} — Saffron House</title>
        <meta name="description" content={item.description} />
        <meta property="og:title" content={`${item.name} — Saffron House`} />
        <meta property="og:description" content={item.description} />
        <meta property="og:type" content="og:product" />
        {item.images?.[0] && <meta property="og:image" content={cld(item.images[0], 1200)} />}
        <script type="application/ld+json">{JSON.stringify(itemJsonLd)}</script>
      </Helmet>
      <Link to="/menu" className="text-sm text-cream/60 hover:text-cream">
        ← Back to menu
      </Link>
      <div className="mt-6 aspect-video overflow-hidden rounded-xl bg-ink-soft">
        <img src={cld(item.images?.[0], 800)} alt={item.name} width={1200} height={675} className="h-full w-full object-cover" />
      </div>
      <div className="mt-8 flex items-start justify-between gap-4">
        <h1 className="font-display text-4xl">{item.name}</h1>
        <span className="whitespace-nowrap text-2xl text-saffron">${unitPrice.toFixed(2)}</span>
      </div>
      <p className="mt-4 max-w-2xl text-cream/70">{item.description}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {item.dietTags?.map((tag) => (
          <span key={tag} className="rounded-full bg-sage/15 px-3 py-1 text-xs text-[#93A18A]">
            {tag}
          </span>
        ))}
        {item.allergens?.map((a) => (
          <span key={a} className="rounded-full border border-cream/20 px-3 py-1 text-xs text-cream/60">
            contains {a}
          </span>
        ))}
      </div>

      {item.ingredients?.length > 0 && (
        <p className="mt-6 text-sm text-cream/50">Ingredients: {item.ingredients.join(', ')}</p>
      )}

      {customizations.length > 0 && (
        <div className="mt-10 space-y-6 border-t border-cream/10 pt-8">
          {customizations.map((group) => (
            <div key={group.name}>
              <h3 className="text-sm uppercase tracking-wide text-cream/50">{group.name}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.options.map((option) => {
                  const isSelected = (selected[group.name] ?? group.options[0]?.label) === option.label
                  return (
                    <button
                      key={option.label}
                      onClick={() => setSelected((s) => ({ ...s, [group.name]: option.label }))}
                      className={`rounded-full px-4 py-2 text-sm ${isSelected ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
                    >
                      {option.label}
                      {option.priceDelta ? ` (+$${option.priceDelta.toFixed(2)})` : ''}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 flex items-center gap-6 border-t border-cream/10 pt-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="h-9 w-9 rounded-full border border-cream/20 text-cream/70"
          >
            −
          </button>
          <span className="w-6 text-center">{qty}</span>
          <button
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase quantity"
            className="h-9 w-9 rounded-full border border-cream/20 text-cream/70"
          >
            +
          </button>
        </div>
        <button onClick={handleAddToCart} className="flex-1 rounded-full bg-saffron px-6 py-3 font-semibold text-ink">
          {added ? 'Added ✓' : `Add to cart — $${(unitPrice * qty).toFixed(2)}`}
        </button>
        <FavoriteButton menuItemId={item._id} />
      </div>

      <UpsellStrip menuItemId={item._id} />
      <ReviewsSection menuItemId={item._id} />
    </main>
  )
}
