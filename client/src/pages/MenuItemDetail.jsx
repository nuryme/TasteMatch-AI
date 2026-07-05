import { Link, useParams } from 'react-router-dom'
import { useMenuItem } from '../api/menu.js'

export default function MenuItemDetail() {
  const { slug } = useParams()
  const { data: item, isLoading, isError } = useMenuItem(slug)

  if (isLoading) {
    return <div className="mx-auto max-w-4xl px-6 py-24 text-cream/60">Loading…</div>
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

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Link to="/menu" className="text-sm text-cream/60 hover:text-cream">
        ← Back to menu
      </Link>
      <div className="mt-6 aspect-video overflow-hidden rounded-xl bg-ink-soft">
        <img src={item.images?.[0]} alt={item.name} width={1200} height={675} className="h-full w-full object-cover" />
      </div>
      <div className="mt-8 flex items-start justify-between gap-4">
        <h1 className="font-display text-4xl">{item.name}</h1>
        <span className="whitespace-nowrap text-2xl text-saffron">${item.price.toFixed(2)}</span>
      </div>
      <p className="mt-4 max-w-2xl text-cream/70">{item.description}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {item.dietTags?.map((tag) => (
          <span key={tag} className="rounded-full bg-sage/15 px-3 py-1 text-xs text-sage">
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
    </main>
  )
}
