import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useCategories, useMenuItems } from '../api/menu.js'
import { useAiSearch } from '../api/ai.js'
import { useCart } from '../context/CartProvider.jsx'
import { usePagination } from '../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../components/ui/PaginationControls.jsx'
import dishImg from '../assets/menu_dish.png'
import { cld } from '../lib/cloudinary.js'

const DIET_TAGS = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'high-protein', 'low-calorie']
const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']

function DishCard({ item }) {
  const { addItem } = useCart()
  // real Size options come from the item; fall back to decorative pills for demo
  const sizeGroup = item.customizations?.find((c) => c.name?.toLowerCase() === 'size')
  const sizes = sizeGroup?.options?.length
    ? sizeGroup.options
    : [
        { label: 'Small', priceDelta: 0 },
        { label: 'Large', priceDelta: 0 },
      ]
  const [size, setSize] = useState(sizes[0])
  const [qty, setQty] = useState(1)
  const price = item.price + (size.priceDelta || 0)

  function handleAdd() {
    addItem(
      {
        menuItemId: item._id,
        slug: item.slug,
        name: item.name,
        image: item.images?.[0],
        unitPrice: price,
        customizations: sizeGroup
          ? [{ name: sizeGroup.name, option: size.label, priceDelta: size.priceDelta }]
          : [],
      },
      qty,
    )
  }

  return (
    <div className="flex flex-col rounded-2xl border border-cream/10 bg-ink-soft p-4 transition-colors hover:border-saffron/40">
      <Link to={`/menu/${item.slug}`} className="group block overflow-hidden rounded-xl bg-ink">
        <img
          src={cld(item.images?.[0], 400) || dishImg}
          alt={item.name}
          loading="lazy"
          width={400}
          height={400}
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* fixed-height rows so every card's name/description/tags/size/footer align across the grid */}
      <div className="mt-4 flex h-14 items-start justify-between gap-3">
        <Link to={`/menu/${item.slug}`} className="line-clamp-2 font-display text-lg">
          {item.name}
        </Link>
        <span className="whitespace-nowrap font-semibold text-saffron">${price.toFixed(2)}</span>
      </div>
      <p className="mt-1 line-clamp-2 h-10 text-sm text-cream/60">{item.description}</p>
      <div className="mt-2 flex h-7 flex-wrap gap-1.5 overflow-hidden">
        {item.dietTags?.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full bg-sage/15 px-2.5 py-1 text-xs text-[#93A18A]">
            {tag}
          </span>
        ))}
      </div>

      <p className="mt-4 text-sm font-semibold">Size</p>
      <div className="mt-2 flex h-9 gap-2 overflow-hidden">
        {sizes.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setSize(s)}
            aria-pressed={size.label === s.label}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
              size.label === s.label
                ? 'bg-saffron font-semibold text-ink'
                : 'border border-cream/20 text-cream/70 hover:border-saffron/50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-auto pt-4 flex items-center gap-3">
        <div className="flex items-center rounded-full border border-cream/20">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="px-3 py-1.5 text-cream/70 transition-colors hover:text-saffron"
          >
            −
          </button>
          <span className="min-w-5 text-center text-sm">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase quantity"
            className="px-3 py-1.5 text-cream/70 transition-colors hover:text-saffron"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
        >
          Add to Cart
        </button>
      </div>
    </div>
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
  const pager = usePagination(items)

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
          <div>
            <div className="mb-4 flex justify-end">
              <PageSizeSelect {...pager} />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {pager.pageItems.map((item) => (
                <DishCard key={item._id} item={item} />
              ))}
            </div>
            <PaginationControls {...pager} />
          </div>
        )}
      </div>
    </main>
  )
}
