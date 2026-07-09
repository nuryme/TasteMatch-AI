import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthProvider.jsx'
import { useMenuItems } from '../../api/menu.js'
import { useUpdateMe } from '../../api/users.js'
import { SkeletonCards } from '../../components/ui/Skeleton.jsx'

export default function Favorites() {
  const { user } = useAuth()
  const { data: allItems = [], isLoading } = useMenuItems({})
  const updateMe = useUpdateMe()

  const favoriteIds = (user.favorites || []).map(String)
  const favorites = allItems.filter((i) => favoriteIds.includes(i._id))

  const remove = (id) =>
    updateMe.mutate(
      { favorites: favoriteIds.filter((f) => f !== id) },
      { onSuccess: () => toast.success('Removed from favorites') },
    )

  return (
    <main>
      <p className="mb-2 text-sm uppercase tracking-[0.3em] text-saffron">Favorites</p>
      <h1 className="font-display text-4xl">Saved dishes</h1>

      {isLoading ? (
        <div className="mt-8"><SkeletonCards count={3} className="h-56" /></div>
      ) : favorites.length === 0 ? (
        <p className="mt-6 text-cream/60">
          No favorites yet — tap the ♥ on any dish page.{' '}
          <Link to="/menu" className="text-saffron underline-offset-4 hover:underline">
            Browse the menu
          </Link>
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {favorites.map((item) => (
            <li key={item._id} className="flex items-center justify-between gap-4 rounded-xl border border-cream/10 bg-ink-soft p-5">
              <div className="min-w-0">
                <Link to={`/menu/${item.slug}`} className="font-display text-lg hover:text-saffron">
                  {item.name}
                </Link>
                <p className="mt-1 line-clamp-1 text-sm text-cream/60">{item.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <span className="text-saffron">${item.price.toFixed(2)}</span>
                <button
                  onClick={() => remove(item._id)}
                  aria-label={`Remove ${item.name} from favorites`}
                  className="text-cream/50 hover:text-red-300"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
