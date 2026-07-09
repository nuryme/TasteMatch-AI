import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from './AuthProvider.jsx'

const CartContext = createContext(null)
const GUEST_KEY = 'tastematch_cart_guest'

// one-time cleanup of the old shared (cross-user) cart key
localStorage.removeItem('tastematch_cart')

function cartItemKey(menuItemId, customizations = []) {
  const sorted = [...customizations].sort((a, b) => a.name.localeCompare(b.name))
  return `${menuItemId}::${sorted.map((c) => `${c.name}=${c.option}`).join(',')}`
}

function loadCart(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || []
  } catch {
    return []
  }
}

function mergeCarts(a, b) {
  const merged = [...a]
  for (const item of b) {
    const existing = merged.find((i) => i.key === item.key)
    if (existing) existing.qty += item.qty
    else merged.push(item)
  }
  return merged
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const storageKey = user ? `tastematch_cart_${user._id}` : GUEST_KEY

  const load = (key) => {
    // logging in: merge whatever the guest added into the user's saved cart, then clear the guest cart
    if (key !== GUEST_KEY) {
      const guestItems = loadCart(GUEST_KEY)
      if (guestItems.length) {
        const merged = mergeCarts(loadCart(key), guestItems)
        localStorage.setItem(key, JSON.stringify(merged))
        localStorage.removeItem(GUEST_KEY)
        return merged
      }
    }
    return loadCart(key)
  }

  const [state, setState] = useState(() => ({ key: storageKey, items: load(storageKey) }))
  const [isOpen, setIsOpen] = useState(false)

  // render-time reset when the logged-in user changes (React-sanctioned derived-state pattern)
  if (state.key !== storageKey) {
    setState({ key: storageKey, items: load(storageKey) })
  }

  const items = state.items
  const setItems = (updater) =>
    setState((prev) => ({ ...prev, items: typeof updater === 'function' ? updater(prev.items) : updater }))

  useEffect(() => {
    localStorage.setItem(state.key, JSON.stringify(state.items))
  }, [state])

  const addItem = ({ menuItemId, slug, name, image, unitPrice, customizations = [] }, qty = 1) => {
    const key = cartItemKey(menuItemId, customizations)
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key)
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      }
      return [...prev, { key, menuItemId, slug, name, image, unitPrice, customizations, qty }]
    })
    setIsOpen(true)
    toast.success(`Added ${name} to cart`)
  }

  const updateQty = (key, qty) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty } : i))))
  }

  const removeItem = (key) => setItems((prev) => prev.filter((i) => i.key !== key))
  const clear = () => setItems([])

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0), [items])
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])

  const value = {
    items,
    addItem,
    updateQty,
    removeItem,
    clear,
    subtotal,
    count,
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((v) => !v),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
