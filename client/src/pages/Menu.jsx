import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCategories, useMenuItems } from '../api/menu.js'

function DishCard({ item }) {
  return (
    <Link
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
        {item.dietTags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.dietTags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-sage/15 px-2.5 py-1 text-xs text-sage">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

export default function Menu() {
  const [category, setCategory] = useState('')
  const { data: categories = [] } = useCategories()
  const { data: items = [], isLoading } = useMenuItems(category ? { category } : {})

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Our Menu</h1>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          onClick={() => setCategory('')}
          className={`rounded-full px-4 py-2 text-sm ${category === '' ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            onClick={() => setCategory(c.slug)}
            className={`rounded-full px-4 py-2 text-sm ${category === c.slug ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-ink-soft" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="mt-12 text-cream/60">No dishes match this category yet.</p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <DishCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </main>
  )
}
