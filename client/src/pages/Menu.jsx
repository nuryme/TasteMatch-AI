import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useCategories, useMenuItems } from '../api/menu.js'
import { useAiSearch } from '../api/ai.js'

const DIET_TAGS = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'high-protein', 'low-calorie']
const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']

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
              <span key={tag} className="rounded-full bg-sage/15 px-2.5 py-1 text-xs text-[#93A18A]">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

const emptyFilters = { dietTags: [], excludeAllergens: [], spiceMax: '', maxPrice: '' }

function FilterPanel({ filters, setFilters }) {
  const toggle = (key, value) => {
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm uppercase tracking-wide text-cream/50">Diet</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIET_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggle('dietTags', tag)}
              className={`rounded-full px-3 py-1.5 text-xs ${filters.dietTags.includes(tag) ? 'bg-sage text-ink' : 'border border-cream/20 text-cream/70'}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-wide text-cream/50">Exclude allergens</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALLERGENS.map((a) => (
            <button
              key={a}
              onClick={() => toggle('excludeAllergens', a)}
              className={`rounded-full px-3 py-1.5 text-xs ${filters.excludeAllergens.includes(a) ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-wide text-cream/50">Max spice</h2>
        <select
          value={filters.spiceMax}
          onChange={(e) => setFilters((f) => ({ ...f, spiceMax: e.target.value }))}
          aria-label="Max spice level"
          className="mt-3 w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        >
          <option value="">Any</option>
          <option value="0">Mild</option>
          <option value="1">Medium</option>
          <option value="2">Hot</option>
          <option value="3">Very hot</option>
        </select>
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-wide text-cream/50">Max price</h2>
        <input
          type="number"
          min="0"
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
          placeholder="Any"
          aria-label="Max price"
          className="mt-3 w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm placeholder:text-cream/40"
        />
      </div>

      {(filters.dietTags.length > 0 || filters.excludeAllergens.length > 0 || filters.spiceMax || filters.maxPrice) && (
        <button onClick={() => setFilters(emptyFilters)} className="text-sm text-saffron underline">
          Clear filters
        </button>
      )}
    </div>
  )
}

export default function Menu() {
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [filters, setFilters] = useState(emptyFilters)
  const { data: categories = [] } = useCategories()
  const aiSearch = useAiSearch()

  useEffect(() => {
    const query = search.trim()
    if (query.length < 2) {
      setAiResult(null)
      return
    }
    const timeout = setTimeout(() => {
      aiSearch.mutate(query, { onSuccess: setAiResult })
    }, 500)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const queryParams = {
    ...(category && { category }),
    ...(filters.dietTags.length && { dietTags: filters.dietTags.join(',') }),
    ...(filters.excludeAllergens.length && { excludeAllergens: filters.excludeAllergens.join(',') }),
    ...(filters.spiceMax !== '' && { spiceMax: filters.spiceMax }),
    ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
  }
  const { data: allItems = [], isLoading } = useMenuItems(queryParams)
  const items = aiResult ? allItems.filter((i) => aiResult.matchIds.includes(i._id)) : allItems

  const menuJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: 'Saffron House Menu',
    hasMenuSection: categories.map((c) => ({
      '@type': 'MenuSection',
      name: c.name,
      hasMenuItem: allItems
        .filter((i) => (i.categoryId?._id || i.categoryId) === c._id)
        .map((i) => ({ '@type': 'MenuItem', name: i.name, description: i.description, offers: { '@type': 'Offer', price: i.price, priceCurrency: 'USD' } })),
    })),
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <Helmet>
        <title>Menu — Saffron House</title>
        <meta name="description" content="Browse the full Saffron House menu — halal-friendly fusion dishes, filterable by diet, spice, and allergens." />
        <script type="application/ld+json">{JSON.stringify(menuJsonLd)}</script>
      </Helmet>
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">Saffron House</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Our Menu</h1>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Ask for anything — e.g. 'something light and spicy'"
        className="mt-8 w-full max-w-md rounded-full border border-cream/20 bg-ink-soft px-5 py-3 text-sm placeholder:text-cream/40"
      />
      {aiSearch.isPending && <p className="mt-2 text-xs text-cream/60">Thinking…</p>}
      {aiResult && !aiSearch.isPending && <p className="mt-2 text-xs text-sage">{aiResult.interpretation}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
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

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
        <details className="lg:hidden">
          <summary className="cursor-pointer rounded-lg border border-cream/20 px-4 py-2 text-sm">Filters</summary>
          <div className="mt-4">
            <FilterPanel filters={filters} setFilters={setFilters} />
          </div>
        </details>
        <aside className="hidden lg:block">
          <FilterPanel filters={filters} setFilters={setFilters} />
        </aside>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-ink-soft" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-cream/60">No dishes match these filters yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <DishCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
