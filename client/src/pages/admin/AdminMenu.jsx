import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  useCategories,
  useAdminMenuItems,
  useCreateMenuItem,
  useUpdateMenuItem,
  useDeleteMenuItem,
  uploadMenuImage,
} from '../../api/menu.js'
import { usePagination } from '../../hooks/usePagination.js'
import PaginationControls, { PageSizeSelect } from '../../components/ui/PaginationControls.jsx'
import { cld } from '../../lib/cloudinary.js'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']
const DIET_TAGS = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'high-protein', 'low-calorie']
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drinks']

const emptyForm = {
  name: '',
  description: '',
  categoryId: '',
  price: '',
  images: [],
  ingredients: '',
  allergens: [],
  spiceLevel: 0,
  dietTags: [],
  mealTypes: [],
  isSignature: false,
  isChefsPick: false,
  isSeasonal: false,
  isAvailable: true,
}

function toFormState(item) {
  if (!item) return emptyForm
  return {
    ...emptyForm,
    ...item,
    categoryId: item.categoryId?._id || item.categoryId || '',
    ingredients: (item.ingredients || []).join(', '),
  }
}

function MultiToggle({ options, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          type="button"
          key={o}
          onClick={() => onToggle(o)}
          className={`rounded-full px-3 py-1.5 text-xs ${selected.includes(o) ? 'bg-saffron text-ink' : 'border border-cream/20 text-cream/70'}`}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

function MenuItemDrawer({ item, categories, onClose }) {
  const [form, setForm] = useState(() => toFormState(item))
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const createItem = useCreateMenuItem()
  const updateItem = useUpdateMenuItem()

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const toggleArray = (key, value) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }))

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadMenuImage(file)
      setForm((f) => ({ ...f, images: [url] }))
    } catch {
      setError('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {
      name: form.name,
      description: form.description,
      categoryId: form.categoryId,
      price: Number(form.price),
      images: form.images,
      ingredients: form.ingredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      allergens: form.allergens,
      spiceLevel: Number(form.spiceLevel),
      dietTags: form.dietTags,
      mealTypes: form.mealTypes,
      isSignature: form.isSignature,
      isChefsPick: form.isChefsPick,
      isSeasonal: form.isSeasonal,
      isAvailable: form.isAvailable,
    }
    try {
      if (item?._id) {
        await updateItem.mutateAsync({ id: item._id, ...payload })
      } else {
        await createItem.mutateAsync(payload)
      }
      toast.success(item?._id ? 'Dish updated' : 'Dish created')
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save item')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/70" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={item?._id ? 'Edit dish' : 'New dish'}
        className="h-full w-full max-w-md space-y-4 overflow-y-auto bg-ink-soft p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">{item?._id ? 'Edit dish' : 'New dish'}</h2>
          <button type="button" onClick={onClose} className="text-cream/60">
            ✕
          </button>
        </div>

        <input
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="Name"
          className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Description"
          rows={2}
          className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />

        <select
          required
          value={form.categoryId}
          onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
          aria-label="Category"
          className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          required
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
          placeholder="Price"
          className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />

        <div>
          <input type="file" accept="image/*" onChange={handleUpload} className="text-xs text-cream/60" />
          {uploading && <p className="mt-1 text-xs text-cream/60">Uploading…</p>}
          <input
            type="url"
            value={form.images[0] || ''}
            onChange={(e) => setForm((f) => ({ ...f, images: e.target.value ? [e.target.value] : [] }))}
            placeholder="…or paste an image URL"
            className="mt-2 w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
          />
          {form.images[0] && <img src={cld(form.images[0], 200)} alt="" className="mt-2 h-24 w-24 rounded-lg object-cover" />}
        </div>

        <input
          value={form.ingredients}
          onChange={(e) => setForm((f) => ({ ...f, ingredients: e.target.value }))}
          placeholder="Ingredients (comma-separated)"
          className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
        />

        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-cream/50">Allergens</p>
          <MultiToggle options={ALLERGENS} selected={form.allergens} onToggle={(v) => toggleArray('allergens', v)} />
        </div>
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-cream/50">Diet tags</p>
          <MultiToggle options={DIET_TAGS} selected={form.dietTags} onToggle={(v) => toggleArray('dietTags', v)} />
        </div>
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-cream/50">Meal types</p>
          <MultiToggle options={MEAL_TYPES} selected={form.mealTypes} onToggle={(v) => toggleArray('mealTypes', v)} />
        </div>

        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-cream/50">Spice level</p>
          <select
            value={form.spiceLevel}
            onChange={(e) => setForm((f) => ({ ...f, spiceLevel: e.target.value }))}
            aria-label="Spice level"
            className="w-full rounded-lg border border-cream/20 bg-ink px-3 py-2 text-sm"
          >
            <option value={0}>Mild</option>
            <option value={1}>Medium</option>
            <option value={2}>Hot</option>
            <option value={3}>Very hot</option>
          </select>
        </div>

        <div className="space-y-2 text-sm text-cream/80">
          {['isSignature', 'isChefsPick', 'isSeasonal', 'isAvailable'].map((key) => (
            <label key={key} className="flex items-center justify-between border-b border-cream/10 py-2">
              <span className="capitalize">{key.replace('is', '')}</span>
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
                className="h-5 w-5"
              />
            </label>
          ))}
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={createItem.isPending || updateItem.isPending}
          className="w-full rounded-full bg-saffron px-6 py-3 font-semibold text-ink disabled:opacity-50"
        >
          {item?._id ? 'Save changes' : 'Create dish'}
        </button>
      </form>
    </div>
  )
}

export default function AdminMenu() {
  const { data: items = [], isLoading } = useAdminMenuItems()
  const { data: categories = [] } = useCategories()
  const updateItem = useUpdateMenuItem()
  const deleteItem = useDeleteMenuItem()
  const [editing, setEditing] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const pager = usePagination(items)

  if (isLoading) return <SkeletonRows count={6} className="h-14" />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Menu</h1>
        <PageSizeSelect {...pager} />
        <button
          onClick={() => {
            setEditing(null)
            setDrawerOpen(true)
          }}
          className="rounded-full bg-saffron px-5 py-2 text-sm font-semibold text-ink"
        >
          + New dish
        </button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-cream/50">
            <tr className="border-b border-cream/10">
              <th className="py-3 pr-4">Dish</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Flags</th>
              <th className="py-3 pr-4">Available</th>
              <th className="py-3 pr-4" />
            </tr>
          </thead>
          <tbody>
            {pager.pageItems.map((item) => (
              <tr key={item._id} className="border-b border-cream/5 text-cream/80">
                <td className="py-3 pr-4">{item.name}</td>
                <td className="py-3 pr-4">{item.categoryId?.name}</td>
                <td className="py-3 pr-4 text-saffron">${item.price.toFixed(2)}</td>
                <td className="py-3 pr-4 text-xs text-cream/50">
                  {[item.isSignature && 'Signature', item.isChefsPick && "Chef's pick", item.isSeasonal && 'Seasonal']
                    .filter(Boolean)
                    .join(', ')}
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() =>
                      updateItem.mutate(
                        { id: item._id, isAvailable: !item.isAvailable },
                        { onSuccess: () => toast.success(item.isAvailable ? 'Dish hidden' : 'Dish made available') },
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs ${item.isAvailable ? 'border border-sage text-sage' : 'border border-cream/30 text-cream/50'}`}
                  >
                    {item.isAvailable ? 'Available' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => {
                      setEditing(item)
                      setDrawerOpen(true)
                    }}
                    className="mr-3 text-xs text-saffron underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteItem.mutate(item._id, { onSuccess: () => toast.success('Dish deleted') })}
                    className="text-xs text-cream/40 underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <PaginationControls {...pager} />
      </div>

      {drawerOpen && (
        <MenuItemDrawer item={editing} categories={categories} onClose={() => setDrawerOpen(false)} />
      )}
    </div>
  )
}
