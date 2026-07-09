import { toast } from 'sonner'
import { useAuth } from '../../context/AuthProvider.jsx'
import { useUpdateMe } from '../../api/users.js'

const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']

export default function Preferences() {
  const { user } = useAuth()
  const updateMe = useUpdateMe()
  const allergies = user.allergies || []

  const toggle = (allergen) => {
    const next = allergies.includes(allergen) ? allergies.filter((a) => a !== allergen) : [...allergies, allergen]
    updateMe.mutate(
      { allergies: next },
      { onSuccess: () => toast.success('Preferences saved'), onError: () => toast.error('Could not save — try again.') },
    )
  }

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Preferences</p>
      <h1 className="font-display text-4xl">Dietary preferences</h1>

      <h2 className="mt-8 text-sm uppercase tracking-wide text-cream/50">Allergies</h2>
      <p className="mt-2 text-sm text-cream/60">
        Dishes containing these are always excluded from your AI recommendations.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {ALLERGENS.map((a) => (
          <button
            key={a}
            onClick={() => toggle(a)}
            aria-pressed={allergies.includes(a)}
            className={`rounded-full px-4 py-2 text-sm ${allergies.includes(a) ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
          >
            {a}
          </button>
        ))}
      </div>

      <p className="mt-10 text-sm text-cream/50">
        Craving, spice, and budget preferences are remembered from your last AI assistant session on this device.
      </p>
    </main>
  )
}
