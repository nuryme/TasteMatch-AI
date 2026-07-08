import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthProvider.jsx'
import { useCart } from '../../context/CartProvider.jsx'
import { useMenuItems } from '../../api/menu.js'
import { useRecommend } from '../../api/ai.js'
import { api } from '../../api/axios.js'
import { cld } from '../../lib/cloudinary.js'

const SPICE_LEVELS = [
  { value: 0, label: 'Mild' },
  { value: 1, label: 'Medium' },
  { value: 2, label: 'Hot' },
  { value: 3, label: 'Very hot' },
]
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drinks']
const HEALTH_GOALS = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'high-protein', 'low-calorie']
const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']
const STEPS = ['craving', 'spice', 'budget', 'mealType', 'healthGoals', 'allergies']
const STORAGE_KEY = 'tastematch_ai_prefs'
const DEFAULT_PREFS = { craving: '', spiceLevel: 1, budget: '', mealType: '', healthGoals: [], allergies: [] }

function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}) }
  } catch {
    return DEFAULT_PREFS
  }
}

export default function Assistant() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const { data: menuItems = [] } = useMenuItems({})
  const recommend = useRecommend()

  const [step, setStep] = useState(0)
  const [prefs, setPrefs] = useState(loadPrefs)
  const [results, setResults] = useState(null)

  useEffect(() => {
    if (user?.allergies?.length && prefs.allergies.length === 0) {
      setPrefs((p) => ({ ...p, allergies: user.allergies }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const toggleArrayValue = (key, value) => {
    setPrefs((p) => ({ ...p, [key]: p[key].includes(value) ? p[key].filter((v) => v !== value) : [...p[key], value] }))
  }

  const isLast = step === STEPS.length - 1

  const addToCart = (item) =>
    addItem({ menuItemId: item._id, slug: item.slug, name: item.name, image: item.images?.[0], unitPrice: item.price })

  const handleNext = async () => {
    if (!isLast) {
      setStep((s) => s + 1)
      return
    }
    const data = await recommend.mutateAsync({
      craving: prefs.craving || undefined,
      spiceLevel: prefs.spiceLevel,
      budget: prefs.budget ? Number(prefs.budget) : undefined,
      mealType: prefs.mealType || undefined,
      healthGoals: prefs.healthGoals,
      allergies: prefs.allergies,
    })
    if (user && prefs.allergies.length) {
      api.patch('/auth/me', { allergies: prefs.allergies }).catch(() => {})
    }
    setResults(data)
  }

  const picks = useMemo(() => {
    if (!results) return []
    const byId = new Map(menuItems.map((i) => [i._id, i]))
    return results.picks.map((p) => ({ ...p, item: byId.get(p.menuItemId) })).filter((p) => p.item)
  }, [results, menuItems])

  if (results) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-sm uppercase tracking-[0.3em] text-saffron">Your matches</p>
        <h1 className="mt-2 font-display text-4xl">We think you&apos;ll love these</h1>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {picks.map(({ item, reason }) => (
            <div key={item._id} className="overflow-hidden rounded-xl border border-cream/10 bg-ink-soft">
              <div className="aspect-4/3 overflow-hidden bg-ink">
                <img
                  src={cld(item.images?.[0], 400)}
                  alt={item.name}
                  width={400}
                  height={300}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg">{item.name}</h3>
                  <span className="whitespace-nowrap text-saffron">${item.price.toFixed(2)}</span>
                </div>
                <p className="mt-2 text-sm text-cream/60">{reason}</p>
                <button onClick={() => addToCart(item)} className="mt-4 w-full rounded-full border border-saffron px-4 py-2 text-sm text-saffron">
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-8">
          <span className="font-display text-xl">
            Total: <span className="text-saffron">${results.total.toFixed(2)}</span>
          </span>
          <button
            onClick={() => picks.forEach(({ item }) => addToCart(item))}
            className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink"
          >
            Add all to cart
          </button>
        </div>
        <button
          onClick={() => {
            setResults(null)
            setStep(0)
          }}
          className="mt-6 text-sm text-cream/50 underline"
        >
          Start over
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-saffron">AI Food Assistant</p>
      <h1 className="mt-2 font-display text-4xl">What are you craving?</h1>

      <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-ink-soft">
        <div
          className="h-full bg-saffron transition-all duration-300"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <div className="mt-10 min-h-[220px]">
        {step === 0 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Craving</h2>
            <input
              autoFocus
              value={prefs.craving}
              onChange={(e) => setPrefs((p) => ({ ...p, craving: e.target.value }))}
              placeholder="e.g. something spicy and comforting"
              className="mt-4 w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 placeholder:text-cream/40"
            />
          </div>
        )}
        {step === 1 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Spice level</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {SPICE_LEVELS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setPrefs((p) => ({ ...p, spiceLevel: s.value }))}
                  className={`rounded-full px-5 py-2.5 text-sm ${prefs.spiceLevel === s.value ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Budget</h2>
            <input
              type="number"
              min="0"
              autoFocus
              value={prefs.budget}
              onChange={(e) => setPrefs((p) => ({ ...p, budget: e.target.value }))}
              placeholder="e.g. 25"
              className="mt-4 w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 placeholder:text-cream/40"
            />
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Meal type</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {MEAL_TYPES.map((m) => (
                <button
                  key={m}
                  onClick={() => setPrefs((p) => ({ ...p, mealType: p.mealType === m ? '' : m }))}
                  className={`rounded-full px-4 py-2 text-sm capitalize ${prefs.mealType === m ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 4 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Health goals</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {HEALTH_GOALS.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleArrayValue('healthGoals', g)}
                  className={`rounded-full px-4 py-2 text-sm ${prefs.healthGoals.includes(g) ? 'bg-sage text-ink' : 'border border-cream/20 text-cream/70'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 5 && (
          <div>
            <h2 className="text-sm uppercase tracking-wide text-cream/50">Allergies to avoid</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {ALLERGENS.map((a) => (
                <button
                  key={a}
                  onClick={() => toggleArrayValue('allergies', a)}
                  className={`rounded-full px-4 py-2 text-sm ${prefs.allergies.includes(a) ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {recommend.isError && <p className="mt-4 text-sm text-red-400">Something went wrong. Please try again.</p>}

      <div className="mt-10 flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="text-sm text-cream/50 disabled:opacity-0"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          disabled={recommend.isPending}
          className="rounded-full bg-saffron px-6 py-3 font-semibold text-ink disabled:opacity-50"
        >
          {isLast ? (recommend.isPending ? 'Finding dishes…' : 'Show me dishes') : 'Next →'}
        </button>
      </div>
    </main>
  )
}
